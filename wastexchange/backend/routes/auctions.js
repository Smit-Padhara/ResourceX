const express = require('express');
const router = express.Router();
const { getAuctions, getAuctionById, createAuction, placeBid } = require('../controllers/auctionController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getAuctions);
router.get('/:id', getAuctionById);
router.post('/', protect, authorize('user', 'admin'), createAuction);
router.post('/:id/bid', protect, authorize('user', 'admin'), placeBid);

module.exports = router;
