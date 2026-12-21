const User = require('../models/User');
const { verifyGstinWithApi, normalizeGstin } = require('../utils/gstinService');

// @desc    Verify a GSTIN via gstinapi.in
// @route   GET /api/gst/verify/:gstin
// @route   POST /api/gst/verify
// @access  Public (Rate-limited)
const verifyGstin = async (req, res) => {
  try {
    const rawGstin = req.params.gstin || req.body?.gstin;
    const includeProfile = req.query.include === 'profile' || req.body?.includeProfile === true;

    if (!rawGstin) {
      return res.status(400).json({
        success: false,
        message: 'GSTIN number is required.'
      });
    }

    const result = await verifyGstinWithApi(rawGstin, { includeProfile });

    if (!result.found) {
      return res.status(result.statusCode || 400).json({
        success: false,
        valid: false,
        found: false,
        active: false,
        configured: result.configured,
        errorCode: result.errorCode,
        gstin: result.gstin,
        message: result.message
      });
    }

    return res.status(200).json({
      success: true,
      valid: result.valid,
      found: result.found,
      active: result.active,
      configured: result.configured,
      gstin: result.gstin,
      data: result.details,
      raw: result.data,
      creditsRemaining: result.creditsRemaining,
      responseMs: result.responseMs,
      message: result.message
    });
  } catch (error) {
    console.error('[GST Controller] verifyGstin error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during GSTIN verification.'
    });
  }
};

// @desc    Verify and attach a GSTIN to the authenticated user's profile via gstinapi.in
// @route   POST /api/gst/verify-account
// @access  Private
const verifyAccountGstin = async (req, res) => {
  try {
    const rawGstin = req.body?.gstin || req.user?.gstin;
    if (!rawGstin) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a GSTIN number to verify.'
      });
    }

    const cleanGstin = normalizeGstin(rawGstin);
    const result = await verifyGstinWithApi(cleanGstin, { includeProfile: true });

    if (!result.found) {
      return res.status(result.statusCode || 400).json({
        success: false,
        valid: false,
        found: false,
        active: false,
        configured: result.configured,
        errorCode: result.errorCode,
        gstin: result.gstin,
        message: result.message
      });
    }

    const newGstStatus = result.active ? 'Verified' : 'Rejected';
    const newIsVerified = Boolean(result.active);
    const userId = (req.user._id || req.user.id).toString();

    let updatedUser = null;
    if (global.memoryStore && global.memoryStore.users) {
      const idx = global.memoryStore.users.findIndex(u => u._id.toString() === userId);
      if (idx !== -1) {
        global.memoryStore.users[idx].gstin = result.gstin;
        global.memoryStore.users[idx].gstVerificationStatus = newGstStatus;
        global.memoryStore.users[idx].isVerified = newIsVerified;
        global.memoryStore.users[idx].gstDetails = result.details;
        updatedUser = global.memoryStore.users[idx];
      }
    } else {
      updatedUser = await User.findById(userId);
      if (updatedUser) {
        updatedUser.gstin = result.gstin;
        updatedUser.gstVerificationStatus = newGstStatus;
        updatedUser.isVerified = newIsVerified;
        updatedUser.gstDetails = result.details;
        await updatedUser.save();
      }
    }

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    return res.status(200).json({
      success: true,
      valid: result.valid,
      active: result.active,
      gstin: result.gstin,
      gstVerificationStatus: newGstStatus,
      data: result.details,
      message: result.message,
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        organization: updatedUser.organization,
        gstin: updatedUser.gstin,
        gstVerificationStatus: updatedUser.gstVerificationStatus,
        gstDetails: updatedUser.gstDetails,
        role: updatedUser.role,
        isVerified: updatedUser.isVerified,
        location: updatedUser.location,
        contactPhone: updatedUser.contactPhone,
        avatar: updatedUser.avatar
      }
    });
  } catch (error) {
    console.error('[GST Controller] verifyAccountGstin error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while verifying account GSTIN.'
    });
  }
};

module.exports = {
  verifyGstin,
  verifyAccountGstin
};
