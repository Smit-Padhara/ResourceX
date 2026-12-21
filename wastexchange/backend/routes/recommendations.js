const express = require('express');
const router = express.Router();
const { getRecommendationsForListing } = require('../controllers/recommendationController');
const { protect, authorize } = require('../middleware/auth');

router.get('/:listingId', protect, authorize('user', 'admin'), getRecommendationsForListing);

module.exports = router;
