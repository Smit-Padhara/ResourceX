const express = require('express');
const router = express.Router();
const { verifyGstin, verifyAccountGstin } = require('../controllers/gstController');
const { protect } = require('../middleware/auth');
const { gstVerifyLimiter } = require('../middleware/rateLimiter');

// Public live GSTIN lookup via gstinapi.in (rate-limited)
router.get('/verify/:gstin', gstVerifyLimiter, verifyGstin);
router.post('/verify', gstVerifyLimiter, verifyGstin);

// Authenticated user self-verification of account GSTIN
router.post('/verify-account', protect, gstVerifyLimiter, verifyAccountGstin);

module.exports = router;
