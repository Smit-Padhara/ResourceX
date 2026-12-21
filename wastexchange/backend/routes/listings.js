const express = require('express');
const router = express.Router();
const { getMyListings, createListing, updateListing, deleteListing } = require('../controllers/listingController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my', protect, authorize('user', 'admin'), getMyListings);
router.post('/', protect, authorize('user', 'admin'), createListing);
router.put('/:id', protect, authorize('user', 'admin'), updateListing);
router.delete('/:id', protect, authorize('user', 'admin'), deleteListing);

module.exports = router;
