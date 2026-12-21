const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'wastexchange_super_secret_jwt_key_2026';

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, token missing' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Support memory store user lookup if DB isn't running or regular Mongoose findById
    if (global.memoryStore && global.memoryStore.users) {
      const user = global.memoryStore.users.find(u => u._id.toString() === decoded.id);
      if (user) {
        req.user = user;
        return next();
      }
    }

    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' });
    }

    if (req.user.isSuspended) {
      return res.status(403).json({ success: false, message: 'Your account has been suspended by an administrator.' });
    }

    // Invalidate sessions issued before password was changed
    if (req.user.passwordChangedAt) {
      const changedTimestamp = Math.floor(new Date(req.user.passwordChangedAt).getTime() / 1000);
      if (decoded.iat && decoded.iat < changedTimestamp) {
        return res.status(401).json({
          success: false,
          message: 'Your password was recently changed. Please log in again with your new credentials.'
        });
      }
    }

    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Not authorized, invalid token' });
  }
};

const authorize = (...roles) => {
  const normalizedAllowed = roles.map(r => r.toLowerCase());
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }
    const userRole = (req.user.role || '').toLowerCase();

    // Check if user role matches allowed roles directly or via normalized synonyms
    const isAllowed = normalizedAllowed.some(allowed => {
      if (allowed === 'admin') {
        return userRole === 'admin';
      }
      if (allowed === 'user') {
        return userRole === 'user' || userRole === 'buyer' || userRole === 'industry';
      }
      if (allowed === 'buyer' || allowed === 'industry') {
        // Any unified user can perform buyer or industry actions
        return userRole === 'user' || userRole === allowed;
      }
      return userRole === allowed;
    });

    if (!isAllowed) {
      return res.status(403).json({ 
        success: false, 
        message: `User role '${req.user.role}' is not authorized to access this resource` 
      });
    }
    next();
  };
};

module.exports = { protect, authorize, JWT_SECRET };
