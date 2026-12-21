const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { JWT_SECRET } = require('../middleware/auth');
const { PREDEFINED_SECURITY_QUESTIONS, normalizeAnswer, getQuestionById } = require('../utils/securityQuestions');
const { verifyGstinWithApi, isValidGstinFormat, normalizeGstin } = require('../utils/gstinService');

// Helper to generate token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new unified user account with 3 security questions
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, organization, gstin, password, confirmPassword, location, contactPhone, role, securityQuestions } = req.body;

    // Reject attempt to elevate to admin role via public registration
    if (role && (role.toLowerCase() === 'admin')) {
      return res.status(403).json({ 
        success: false, 
        message: 'Security violation: Admin accounts cannot be created via public registration.' 
      });
    }

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    // Validate 3 distinct security questions with corresponding answers
    if (!securityQuestions || !Array.isArray(securityQuestions) || securityQuestions.length !== 3) {
      return res.status(400).json({
        success: false,
        message: 'Security Questions Required: You must select and answer exactly 3 security questions.'
      });
    }

    const questionIds = new Set();
    const processedQuestions = [];

    for (const sq of securityQuestions) {
      if (!sq.questionId || !sq.answer) {
        return res.status(400).json({
          success: false,
          message: 'All 3 security questions must have a question selection and a non-empty answer.'
        });
      }

      if (questionIds.has(sq.questionId)) {
        return res.status(400).json({
          success: false,
          message: 'Duplicate question detected: You must select 3 different security questions.'
        });
      }
      questionIds.add(sq.questionId);

      const predefinedQ = getQuestionById(sq.questionId);
      if (!predefinedQ) {
        return res.status(400).json({
          success: false,
          message: `Invalid security question selected: ${sq.questionId}`
        });
      }

      const normalizedAns = normalizeAnswer(sq.answer);
      if (normalizedAns.length < 2) {
        return res.status(400).json({
          success: false,
          message: `Answer for "${predefinedQ.text}" must be at least 2 characters long.`
        });
      }

      // Hash the normalized answer securely using bcrypt
      const answerHash = await bcrypt.hash(normalizedAns, 10);
      processedQuestions.push({
        questionId: sq.questionId,
        question: predefinedQ.text,
        answerHash
      });
    }

    const cleanGstin = gstin ? normalizeGstin(gstin) : '24AAACG1234A1Z5';
    if (gstin && !isValidGstinFormat(cleanGstin)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 15-character GSTIN (e.g., 24AAACG1234A1Z5).'
      });
    }

    const userExists = await User.findOne({ email: cleanEmail });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'A user with this email address already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    // Every newly registered regular account strictly receives the 'user' role
    const assignedRole = 'user';
    let isVerified = false;
    let gstStatus = cleanGstin ? 'Pending Verification' : 'Verified';
    let gstDetails = null;
    let gstVerificationNote = null;

    // Attempt live GSTIN verification via gstinapi.in when an API key is configured
    if (gstin && process.env.GSTIN_API_KEY && process.env.GSTIN_API_KEY.trim()) {
      const gstLookup = await verifyGstinWithApi(cleanGstin);
      gstVerificationNote = gstLookup.message;
      if (gstLookup.valid) {
        isVerified = true;
        gstStatus = 'Verified';
        gstDetails = gstLookup.details;
      } else if (gstLookup.found && !gstLookup.active) {
        isVerified = false;
        gstStatus = 'Rejected';
        gstDetails = gstLookup.details;
      }
    }

    const createdUser = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      organization: organization ? organization.trim() : `${name.trim()} Industrial Operations`,
      gstin: cleanGstin,
      gstVerificationStatus: gstStatus,
      ...(gstDetails ? { gstDetails } : {}),
      role: assignedRole,
      isVerified,
      location: location || 'Ahmedabad, Gujarat',
      contactPhone: contactPhone || '+91 98765 43210',
      securityQuestions: processedQuestions
    });

    const token = generateToken(createdUser._id, createdUser.role);

    console.log(`✅ [AUTH] New unified user registered successfully with 3 security questions: ${cleanEmail}`);

    res.status(201).json({
      success: true,
      message: 'Registration successful! Your unified account with security questions is ready.',
      gstVerificationNote,
      token,
      user: {
        id: createdUser._id,
        name: createdUser.name,
        email: createdUser.email,
        organization: createdUser.organization,
        gstin: createdUser.gstin,
        gstVerificationStatus: createdUser.gstVerificationStatus,
        gstDetails: createdUser.gstDetails || null,
        role: createdUser.role,
        isVerified: createdUser.isVerified,
        location: createdUser.location,
        contactPhone: createdUser.contactPhone
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration', error: error.message });
  }
};

// @desc    Admin Portal Login
// @route   POST /api/auth/admin-login
// @access  Public (Restricted to Admin accounts)
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const cleanEmail = email.toLowerCase().trim();
    let user = await User.findOne({ email: cleanEmail }).select('+password');

    if (!user && global.memoryStore && global.memoryStore.users) {
      user = global.memoryStore.users.find(u => u.email.toLowerCase() === cleanEmail);
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
    }

    // Role check: Strictly ensure user has admin role
    const userRole = (user.role || '').toLowerCase();
    if (userRole !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied: Regular users cannot log in through the Admin Portal.' 
      });
    }

    if (user.isSuspended) {
      return res.status(403).json({ success: false, message: 'Your admin account has been suspended.' });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        organization: user.organization,
        gstin: user.gstin,
        gstVerificationStatus: user.gstVerificationStatus,
        role: user.role,
        isVerified: true,
        location: user.location,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, message: 'Server error during admin login', error: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. No user found with this email.' });
    }

    if (user.isSuspended) {
      return res.status(403).json({ success: false, message: 'Your account has been suspended by an administrator.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. Password is incorrect.' });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        organization: user.organization,
        gstin: user.gstin || '24AAACG1234A1Z5',
        gstVerificationStatus: user.gstVerificationStatus || 'Verified',
        gstDetails: user.gstDetails || null,
        role: user.role,
        isVerified: user.isVerified,
        location: user.location,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login', error: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
};

// @desc    Get predefined security questions catalog
// @route   GET /api/auth/security-questions/catalog
// @access  Public
const getSecurityQuestionsCatalog = async (req, res) => {
  res.json({
    success: true,
    questions: PREDEFINED_SECURITY_QUESTIONS
  });
};

// @desc    Request security questions for an email (Password Recovery Step 1)
// @route   POST /api/auth/security-questions
// @route   POST /api/auth/forgot-password (alias for backward compatibility)
// @access  Public
const getSecurityQuestions = async (req, res) => {
  try {
    const { email } = req.body;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || typeof email !== 'string' || !emailRegex.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Look up user
    let user = await User.findOne({ email: cleanEmail }).select('+securityQuestions.questionId +securityQuestions.question +securityQuestions.answerHash +role');

    if (!user && global.memoryStore && global.memoryStore.users) {
      user = global.memoryStore.users.find(u => u.email.toLowerCase() === cleanEmail);
    }

    // Standard fallback dummy questions to prevent account enumeration
    const fallbackQuestions = [
      { questionId: 'school_name', question: 'What was the name of your first school?' },
      { questionId: 'childhood_friend', question: 'What was the name of your childhood best friend?' },
      { questionId: 'birth_city', question: 'What is the name of the city where you were born?' }
    ];

    // Protect admin accounts from public security question recovery
    // Also protect accounts without security questions configured
    const userRole = (user?.role || '').toLowerCase();
    if (!user || userRole === 'admin' || !user.securityQuestions || user.securityQuestions.length < 3) {
      return res.status(200).json({
        success: true,
        email: cleanEmail,
        message: 'Security questions retrieved. Please answer all 3 questions to proceed.',
        questions: fallbackQuestions
      });
    }

    // Return only questionId and question text — NEVER expose answerHash
    const safeQuestions = user.securityQuestions.map(q => ({
      questionId: q.questionId,
      question: q.question
    }));

    return res.status(200).json({
      success: true,
      email: cleanEmail,
      message: 'Security questions retrieved. Please answer all 3 questions to proceed.',
      questions: safeQuestions
    });
  } catch (error) {
    console.error('Get security questions error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving security questions', error: error.message });
  }
};

// @desc    Verify security question answers and issue single-use reset authorization token
// @route   POST /api/auth/verify-security-answers
// @access  Public
const verifySecurityAnswers = async (req, res) => {
  try {
    const { email, answers } = req.body;

    if (!email || !answers) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and security question answers are required.' 
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Normalize answers format into an object or array lookup
    let answersMap = {};
    if (Array.isArray(answers)) {
      answers.forEach(item => {
        if (item && item.questionId) {
          answersMap[item.questionId] = item.answer || '';
        }
      });
    } else if (typeof answers === 'object') {
      answersMap = answers;
    }

    // Retrieve user with security fields
    const user = await User.findOne({ email: cleanEmail }).select(
      '+securityQuestions.questionId +securityQuestions.question +securityQuestions.answerHash +securityQuestionAttempts +securityQuestionLockUntil +role +resetPasswordToken +resetPasswordExpire'
    );

    // If account recovery is currently locked
    if (user && user.securityQuestionLockUntil && user.securityQuestionLockUntil > Date.now()) {
      const remainingMinutes = Math.ceil((user.securityQuestionLockUntil.getTime() - Date.now()) / (60 * 1000));
      return res.status(429).json({
        success: false,
        message: `Account recovery is temporarily locked due to multiple failed attempts. Please try again in ${remainingMinutes} minute(s).`
      });
    }

    // Dummy compare to avoid timing analysis when user doesn't exist or is admin
    const accountRole = (user?.role || '').toLowerCase();
    if (!user || accountRole === 'admin' || !user.securityQuestions || user.securityQuestions.length < 3) {
      // Constant-time dummy bcrypt work
      await bcrypt.compare('dummy', '$2a$10$e8w.xLz43uA7Geqk31q4/O72Q/y4qN3K9n2nS4tZ7i6v5u4q3p2u1');
      return res.status(400).json({
        success: false,
        message: 'Security question verification failed. One or more answers are incorrect.'
      });
    }

    // Verify all 3 stored questions
    let allCorrect = true;
    for (const stored of user.securityQuestions) {
      const rawAns = answersMap[stored.questionId];
      if (!rawAns || typeof rawAns !== 'string' || !rawAns.trim()) {
        allCorrect = false;
        break;
      }

      const normalizedAns = normalizeAnswer(rawAns);
      const isMatch = await bcrypt.compare(normalizedAns, stored.answerHash);
      if (!isMatch) {
        allCorrect = false;
        break;
      }
    }

    if (!allCorrect) {
      const currentAttempts = (user.securityQuestionAttempts || 0) + 1;
      user.securityQuestionAttempts = currentAttempts;

      if (currentAttempts >= 5) {
        // Lock out for 15 minutes
        user.securityQuestionLockUntil = new Date(Date.now() + 15 * 60 * 1000);
        await user.save({ validateBeforeSave: false });
        return res.status(429).json({
          success: false,
          message: 'Too many incorrect attempts. Password recovery has been temporarily locked for 15 minutes.'
        });
      }

      const remaining = 5 - currentAttempts;
      await user.save({ validateBeforeSave: false });
      return res.status(400).json({
        success: false,
        message: `One or more security question answers are incorrect. You have ${remaining} attempt(s) remaining.`
      });
    }

    // All 3 answers matched! Reset failed attempts and lockout
    user.securityQuestionAttempts = 0;
    user.securityQuestionLockUntil = undefined;

    // Generate single-use, cryptographically secure 32-byte reset token (64 hex characters)
    const rawResetToken = crypto.randomBytes(32).toString('hex');
    const hashedResetToken = crypto.createHash('sha256').update(rawResetToken).digest('hex');

    // Token expires in 15 minutes
    user.resetPasswordToken = hashedResetToken;
    user.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);

    await user.save({ validateBeforeSave: false });

    return res.status(200).json({
      success: true,
      message: 'Security answers verified successfully! Please set your new password.',
      resetToken: rawResetToken
    });
  } catch (error) {
    console.error('Verify security answers error:', error);
    res.status(500).json({ success: false, message: 'Server error verifying security answers', error: error.message });
  }
};

// @desc    Reset password using single-use reset authorization token
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  try {
    const { resetToken, token, newPassword, confirmPassword, password } = req.body;

    const providedToken = resetToken || token;
    if (!providedToken || typeof providedToken !== 'string' || !providedToken.trim()) {
      return res.status(400).json({ 
        success: false, 
        message: 'Password reset authorization token is required.' 
      });
    }

    const passwordToSet = newPassword || password;
    if (!passwordToSet || typeof passwordToSet !== 'string') {
      return res.status(400).json({ success: false, message: 'New password is required.' });
    }

    const confirmation = confirmPassword || req.body.passwordConfirmation || req.body.confirm_password;
    if (confirmation && passwordToSet !== confirmation) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    if (passwordToSet.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    // Verify token hash and expiration
    const hashedToken = crypto.createHash('sha256').update(providedToken.trim()).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now()}
    }).select('+password +resetPasswordToken +resetPasswordExpire');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset authorization token. Please answer your security questions again.'
      });
    }

    // Hash new password using bcrypt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(passwordToSet, salt);

    user.password = hashedPassword;

    // Single-use guarantee: Invalidate reset token immediately
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    // Clear security question attempts & lockouts
    user.securityQuestionAttempts = 0;
    user.securityQuestionLockUntil = undefined;

    // Invalidate existing sessions/tokens
    user.passwordChangedAt = new Date();

    await user.save();

    console.log(`✅ [AUTH] Password successfully reset via security questions for user: ${user.email}`);

    return res.status(200).json({
      success: true,
      message: 'Your password has been successfully reset! You can now log in with your new password.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ success: false, message: 'Server error during password reset', error: error.message });
  }
};

// @desc    Setup or update security questions for authenticated user
// @route   POST /api/auth/security-questions/setup
// @access  Private
const setupSecurityQuestions = async (req, res) => {
  try {
    const { securityQuestions } = req.body;

    if (!securityQuestions || !Array.isArray(securityQuestions) || securityQuestions.length !== 3) {
      return res.status(400).json({
        success: false,
        message: 'You must provide exactly 3 security questions and answers.'
      });
    }

    const seenIds = new Set();
    const processedQuestions = [];

    for (const item of securityQuestions) {
      if (!item || !item.questionId || !item.answer) {
        return res.status(400).json({
          success: false,
          message: 'Each security question must include a valid questionId and answer.'
        });
      }

      const qId = item.questionId.trim();
      const predefined = getQuestionById(qId);
      if (!predefined) {
        return res.status(400).json({
          success: false,
          message: `Invalid question selection: "${qId}". Please choose from the allowed security questions list.`
        });
      }

      if (seenIds.has(qId)) {
        return res.status(400).json({
          success: false,
          message: 'Security questions must be unique. You cannot select the same question more than once.'
        });
      }
      seenIds.add(qId);

      const normalized = normalizeAnswer(item.answer);
      const questionText = predefined.text || predefined.question;
      if (!normalized || normalized.length < 2) {
        return res.status(400).json({
          success: false,
          message: `Answer for "${questionText}" is too short. Please provide a meaningful answer.`
        });
      }

      const salt = await bcrypt.genSalt(10);
      const answerHash = await bcrypt.hash(normalized, salt);

      processedQuestions.push({
        questionId: qId,
        question: questionText,
        answerHash
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.securityQuestions = processedQuestions;
    user.securityQuestionAttempts = 0;
    user.securityQuestionLockUntil = undefined;
    await user.save({ validateBeforeSave: false });

    return res.status(200).json({
      success: true,
      message: 'Security questions have been successfully configured.'
    });
  } catch (error) {
    console.error('Setup security questions error:', error);
    res.status(500).json({ success: false, message: 'Server error updating security questions', error: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  adminLogin,
  getMe,
  getSecurityQuestionsCatalog,
  getSecurityQuestions,
  forgotPassword: getSecurityQuestions, // backward compatible alias
  verifySecurityAnswers,
  resetPassword,
  setupSecurityQuestions
};
