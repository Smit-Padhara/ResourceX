const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  adminLogin,
  getMe,
  getSecurityQuestionsCatalog,
  getSecurityQuestions,
  verifySecurityAnswers,
  resetPassword,
  setupSecurityQuestions
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const {
  securityQuestionsLimiter,
  verifySecurityAnswersLimiter,
  resetPasswordLimiter
} = require('../middleware/rateLimiter');

// Public catalog of allowed security questions
router.get('/security-questions/catalog', getSecurityQuestionsCatalog);

// Standard auth routes
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/admin-login', adminLogin);
router.get('/me', protect, getMe);

// Security Questions Password Recovery Flow (Replacing OTP completely)
router.post('/security-questions', securityQuestionsLimiter, getSecurityQuestions);
router.post('/forgot-password', securityQuestionsLimiter, getSecurityQuestions); // Backward compatible alias
router.post('/verify-security-answers', verifySecurityAnswersLimiter, verifySecurityAnswers);
router.post('/reset-password', resetPasswordLimiter, resetPassword);

// Authenticated user security questions configuration
router.post('/security-questions/setup', protect, setupSecurityQuestions);

module.exports = router;
