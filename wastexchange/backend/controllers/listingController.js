const WasteListing = require('../models/WasteListing');

// Helper to interact with memory or Mongoose
const getStoreListings = () => global.memoryStore ? global.memoryStore.wasteListings : [];

// @desc    Get all listings for current seller/industry
// @route   GET /api/listings/my
// @access  Private (Industry)
const getMyListings = async (req, res) => {
  try {
    let listings = [];
    if (global.memoryStore) {
      listings = global.memoryStore.wasteListings.filter(l => l.seller.toString() === req.user._id.toString());
    } else {
      listings = await WasteListing.find({ seller: req.user._id }).sort({ createdAt: -1 });
    }
    res.json({ success: true, count: listings.length, data: listings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new waste listing
// @route   POST /api/listings
// @access  Private (Industry)
const createListing = async (req, res) => {
  try {
    const { title, wasteType, quantity, unit, description, location, askingPrice, openToOffers, images, status } = req.body;

    if (!title || !wasteType || !quantity || !unit || !description || askingPrice === undefined) {
      return res.status(400).json({ success: false, message: 'Please fill in all required listing fields' });
    }

    const defaultImages = images && images.length > 0 ? images : [
      'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800'
    ];

    const listingData = {
      _id: '66d100000000000000' + Math.floor(100000 + Math.random() * 900000),
      seller: req.user._id,
      title,
      wasteType,
      quantity: Number(quantity),
      unit,
      description,
      location: location || { city: 'Ahmedabad', state: 'Gujarat', address: 'Industrial Area', lat: 23.0225, lng: 72.5714 },
      askingPrice: Number(askingPrice),
      openToOffers: openToOffers !== undefined ? openToOffers : true,
      images: defaultImages,
      status: status || 'Pending Verification',
      viewsCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    let newListing = listingData;
    try {
      newListing = await WasteListing.create({
        ...listingData,
        seller: req.user._id
      });
    } catch (e) {
      if (global.memoryStore) {
        global.memoryStore.wasteListings.unshift(listingData);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Waste listing created successfully and submitted for admin verification!',
      data: newListing
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update waste listing
// @route   PUT /api/listings/:id
// @access  Private (Industry)
const updateListing = async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = (req.user.role || '').toLowerCase() === 'admin';
    let listing = null;

    if (global.memoryStore) {
      const idx = global.memoryStore.wasteListings.findIndex(l => l._id.toString() === id);
      if (idx !== -1) {
        if (global.memoryStore.wasteListings[idx].seller.toString() !== req.user._id.toString() && !isAdmin) {
          return res.status(403).json({ success: false, message: 'Not authorized to edit this listing' });
        }
        global.memoryStore.wasteListings[idx] = {
          ...global.memoryStore.wasteListings[idx],
          ...req.body,
          status: req.body.status || 'Pending Verification', // Re-verify on edit
          updatedAt: new Date()
        };
        listing = global.memoryStore.wasteListings[idx];
      }
    } else {
      listing = await WasteListing.findById(id);
      if (!listing) {
        return res.status(404).json({ success: false, message: 'Listing not found' });
      }
      if (listing.seller.toString() !== req.user._id.toString() && !isAdmin) {
        return res.status(403).json({ success: false, message: 'Not authorized to edit this listing' });
      }
      Object.assign(listing, req.body);
      listing.status = req.body.status || 'Pending Verification';
      await listing.save();
    }

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    res.json({ success: true, message: 'Listing updated successfully', data: listing });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete waste listing
// @route   DELETE /api/listings/:id
// @access  Private (Owner / Admin)
const deleteListing = async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = (req.user.role || '').toLowerCase() === 'admin';

    if (global.memoryStore) {
      const idx = global.memoryStore.wasteListings.findIndex(l => l._id.toString() === id);
      if (idx !== -1) {
        const item = global.memoryStore.wasteListings[idx];
        if (item.seller.toString() !== req.user._id.toString() && !isAdmin) {
          return res.status(403).json({ success: false, message: 'Forbidden: You do not own this waste listing.' });
        }
        global.memoryStore.wasteListings.splice(idx, 1);
        return res.json({ success: true, message: 'Listing deleted successfully' });
      }
    } else {
      const listing = await WasteListing.findById(id);
      if (listing) {
        if (listing.seller.toString() !== req.user._id.toString() && !isAdmin) {
          return res.status(403).json({ success: false, message: 'Forbidden: You do not own this waste listing.' });
        }
        await listing.deleteOne();
        return res.json({ success: true, message: 'Listing deleted successfully' });
      }
    }
    res.status(404).json({ success: false, message: 'Listing not found' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMyListings,
  createListing,
  updateListing,
  deleteListing
};
