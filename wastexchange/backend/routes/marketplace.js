const express = require('express');
const router = express.Router();
const { getMarketplaceListings, getListingById } = require('../controllers/marketplaceController');

router.get('/', getMarketplaceListings);
router.get('/:id', getListingById);

module.exports = router;
