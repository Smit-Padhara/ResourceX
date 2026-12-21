const rateLimit = require('express-rate-limit');

/**
 * Rate limiter for security questions requests to prevent enumeration attacks.
 */
const securityQuestionsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'test' ? 100 : 15,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many security questions requests from this IP address. Please try again after 15 minutes.'
    });
  }
});

/**
 * Rate limiter for security answers verification to mitigate brute-force attempts.
 */
const verifySecurityAnswersLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'test' ? 100 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many security answer verification attempts from this IP. Please try again after 15 minutes.'
    });
  }
});

/**
 * Rate limiter for reset-password attempts to prevent brute force token attacks.
 */
const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'test' ? 100 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many password reset attempts from this IP address. Please try again after 15 minutes.'
    });
  }
});

/**
 * Rate limiter for live GSTIN verification lookups to protect external API credits.
 */
const gstVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'test' ? 100 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many GSTIN verification requests from this IP. Please try again after 15 minutes.'
    });
  }
});

module.exports = {
  securityQuestionsLimiter,
  verifySecurityAnswersLimiter,
  resetPasswordLimiter,
  forgotPasswordLimiter: securityQuestionsLimiter,
  gstVerifyLimiter
};
