const WasteListing = require('../models/WasteListing');
const User = require('../models/User');

const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
};

// @desc    Get active marketplace waste listings with search & multi-param filters
// @route   GET /api/marketplace
// @access  Public
const getMarketplaceListings = async (req, res) => {
  try {
    const { wasteType, minQty, maxQty, location, minPrice, maxPrice, search, sortBy, lat, lng, radius } = req.query;

    let listings = [];

    if (global.memoryStore && global.memoryStore.wasteListings) {
      listings = global.memoryStore.wasteListings.filter(l => l.status === 'Active');
    } else {
      listings = await WasteListing.find({ status: 'Active' }).populate('seller', 'name organization location contactPhone avatar');
    }

    // Convert Mongoose docs to plain objects if needed
    listings = listings.map(l => (l.toObject ? l.toObject() : { ...l }));

    // Apply Search Filter
    if (search) {
      const q = search.toLowerCase();
      listings = listings.filter(l => 
        l.title.toLowerCase().includes(q) || 
        l.description.toLowerCase().includes(q) ||
        l.wasteType.toLowerCase().includes(q)
      );
    }

    // Filter by Waste Type
    if (wasteType && wasteType !== 'All') {
      listings = listings.filter(l => l.wasteType === wasteType);
    }

    // Filter by Location keyword
    if (location && location !== 'All') {
      const loc = location.toLowerCase();
      listings = listings.filter(l => 
        (l.location && l.location.city && l.location.city.toLowerCase().includes(loc)) ||
        (l.location && l.location.state && l.location.state.toLowerCase().includes(loc)) ||
        (l.location && l.location.address && l.location.address.toLowerCase().includes(loc))
      );
    }

    // Calculate Distance and Filter by Radius if lat & lng provided
    const userLat = lat ? parseFloat(lat) : null;
    const userLng = lng ? parseFloat(lng) : null;
    const maxRadius = radius ? parseFloat(radius) : null;

    if (userLat !== null && !isNaN(userLat) && userLng !== null && !isNaN(userLng)) {
      listings = listings.map(l => {
        if (l.location && typeof l.location.lat === 'number' && typeof l.location.lng === 'number') {
          return {
            ...l,
            distanceKm: calculateDistanceKm(userLat, userLng, l.location.lat, l.location.lng)
          };
        }
        return { ...l, distanceKm: null };
      });

      if (maxRadius !== null && !isNaN(maxRadius) && maxRadius > 0) {
        listings = listings.filter(l => l.distanceKm !== null && l.distanceKm <= maxRadius);
      }
    }

    // Filter by Price Range
    if (minPrice) {
      listings = listings.filter(l => l.askingPrice >= Number(minPrice));
    }
    if (maxPrice) {
      listings = listings.filter(l => l.askingPrice <= Number(maxPrice));
    }

    // Filter by Quantity Range
    if (minQty) {
      listings = listings.filter(l => l.quantity >= Number(minQty));
    }
    if (maxQty) {
      listings = listings.filter(l => l.quantity <= Number(maxQty));
    }

    // Sorting
    if (sortBy === 'distance' || (userLat !== null && !isNaN(userLat) && !sortBy)) {
      listings.sort((a, b) => {
        if (a.distanceKm === null && b.distanceKm === null) return 0;
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });
    } else if (sortBy === 'price_asc') {
      listings.sort((a, b) => a.askingPrice - b.askingPrice);
    } else if (sortBy === 'price_desc') {
      listings.sort((a, b) => b.askingPrice - a.askingPrice);
    } else if (sortBy === 'quantity_desc') {
      listings.sort((a, b) => b.quantity - a.quantity);
    } else {
      // default: newest first
      listings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    // Attach seller details if memory store mode
    if (global.memoryStore) {
      listings = listings.map(item => {
        const sellerObj = global.memoryStore.users.find(u => u._id.toString() === (item.seller._id || item.seller).toString());
        return {
          ...item,
          seller: sellerObj ? {
            _id: sellerObj._id,
            name: sellerObj.name,
            organization: sellerObj.organization,
            location: sellerObj.location,
            contactPhone: sellerObj.contactPhone,
            avatar: sellerObj.avatar
          } : item.seller
        };
      });
    }

    res.json({
      success: true,
      count: listings.length,
      data: listings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single marketplace listing detail
// @route   GET /api/marketplace/:id
// @access  Public
const getListingById = async (req, res) => {
  try {
    const { id } = req.params;
    let listing = null;

    if (global.memoryStore && global.memoryStore.wasteListings) {
      const found = global.memoryStore.wasteListings.find(l => l._id.toString() === id);
      if (found) {
        found.viewsCount = (found.viewsCount || 0) + 1;
        const sellerObj = global.memoryStore.users.find(u => u._id.toString() === (found.seller._id || found.seller).toString());
        listing = {
          ...found,
          seller: sellerObj ? {
            _id: sellerObj._id,
            name: sellerObj.name,
            organization: sellerObj.organization,
            location: sellerObj.location,
            contactPhone: sellerObj.contactPhone,
            avatar: sellerObj.avatar
          } : found.seller
        };
      }
    } else {
      listing = await WasteListing.findById(id).populate('seller', 'name organization location contactPhone avatar');
      if (listing) {
        listing.viewsCount += 1;
        await listing.save();
      }
    }

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Waste listing not found' });
    }

    res.json({ success: true, data: listing });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMarketplaceListings,
  getListingById
};
