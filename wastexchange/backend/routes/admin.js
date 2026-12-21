const express = require('express');
const router = express.Router();
const {
  getAdminOverview,
  getAllUsers,
  updateUserStatus,
  verifyUserGst,
  getPendingVerifications,
  verifyWasteListing,
  verifyAuctionListing,
  getAdminAnalytics
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin', 'Admin'));

router.get('/overview', getAdminOverview);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUserStatus);
router.post('/users/:id/verify-gst', verifyUserGst);
router.get('/verifications', getPendingVerifications);
router.put('/listings/:id/verify', verifyWasteListing);
router.put('/auctions/:id/verify', verifyAuctionListing);
router.get('/analytics', getAdminAnalytics);

module.exports = router;
