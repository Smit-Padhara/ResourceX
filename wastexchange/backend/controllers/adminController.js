const User = require('../models/User');
const WasteListing = require('../models/WasteListing');
const AuctionListing = require('../models/AuctionListing');
const Order = require('../models/Order');
const Complaint = require('../models/Complaint');
const { verifyGstinWithApi } = require('../utils/gstinService');

// @desc    Get Admin Overview Statistics
// @route   GET /api/admin/overview
// @access  Private (Admin)
const getAdminOverview = async (req, res) => {
  try {
    let users = global.memoryStore ? global.memoryStore.users : await User.find();
    let wasteListings = global.memoryStore ? global.memoryStore.wasteListings : await WasteListing.find();
    let auctions = global.memoryStore ? global.memoryStore.auctions : await AuctionListing.find();
    let orders = global.memoryStore ? global.memoryStore.orders : await Order.find();
    let complaints = global.memoryStore ? (global.memoryStore.complaints || []) : await Complaint.find();

    const totalUsers = users.length;
    const pendingUserVerifications = users.filter(u => !u.isVerified && (u.role || '').toLowerCase() !== 'admin').length;
    const pendingGstVerifications = users.filter(u => u.gstVerificationStatus === 'Pending Verification').length;
    const totalListings = wasteListings.length;
    const pendingListingVerifications = wasteListings.filter(l => l.status === 'Pending Verification').length;
    const activeAuctions = auctions.filter(a => a.status === 'Active' || a.status === 'Scheduled').length;
    const pendingAuctionVerifications = auctions.filter(a => a.status === 'Pending Verification').length;
    const totalOrders = orders.length;
    const totalTransactionVolume = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const totalComplaints = complaints.length;
    const pendingComplaints = complaints.filter(c => c.status === 'Pending' || c.status === 'In Review').length;

    res.json({
      success: true,
      stats: {
        totalUsers,
        pendingUserVerifications,
        pendingGstVerifications,
        totalListings,
        pendingListingVerifications,
        activeAuctions,
        pendingAuctionVerifications,
        totalOrders,
        totalTransactionVolume,
        totalComplaints,
        pendingComplaints
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users for Admin management
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res) => {
  try {
    let users = global.memoryStore ? global.memoryStore.users : await User.find().select('-password');
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle user verification, GSTIN status, or suspension
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isVerified, isSuspended, gstVerificationStatus } = req.body;

    let user = null;
    if (global.memoryStore && global.memoryStore.users) {
      const idx = global.memoryStore.users.findIndex(u => u._id.toString() === id);
      if (idx !== -1) {
        if (isVerified !== undefined) {
          global.memoryStore.users[idx].isVerified = isVerified;
          if (isVerified) global.memoryStore.users[idx].gstVerificationStatus = 'Verified';
        }
        if (isSuspended !== undefined) global.memoryStore.users[idx].isSuspended = isSuspended;
        if (gstVerificationStatus !== undefined) global.memoryStore.users[idx].gstVerificationStatus = gstVerificationStatus;
        user = global.memoryStore.users[idx];
      }
    } else {
      user = await User.findById(id);
      if (user) {
        if (isVerified !== undefined) {
          user.isVerified = isVerified;
          if (isVerified) user.gstVerificationStatus = 'Verified';
        }
        if (isSuspended !== undefined) user.isSuspended = isSuspended;
        if (gstVerificationStatus !== undefined) user.gstVerificationStatus = gstVerificationStatus;
        await user.save();
      }
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, message: 'User & GST status updated successfully', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Live verify a user's GSTIN via gstinapi.in and update user status
// @route   POST /api/admin/users/:id/verify-gst
// @access  Private (Admin)
const verifyUserGst = async (req, res) => {
  try {
    const { id } = req.params;
    const overrideGstin = req.body?.gstin;

    let user = null;
    if (global.memoryStore && global.memoryStore.users) {
      user = global.memoryStore.users.find(u => u._id.toString() === id);
    } else {
      user = await User.findById(id);
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const targetGstin = overrideGstin || user.gstin;
    if (!targetGstin) {
      return res.status(400).json({ success: false, message: 'User does not have a GSTIN on file.' });
    }

    const result = await verifyGstinWithApi(targetGstin, { includeProfile: true });

    if (!result.configured) {
      return res.status(503).json({
        success: false,
        configured: false,
        message: result.message
      });
    }

    if (!result.found && result.statusCode !== 404) {
      return res.status(result.statusCode || 502).json({
        success: false,
        errorCode: result.errorCode,
        message: result.message
      });
    }

    const newGstStatus = result.active ? 'Verified' : 'Rejected';
    const newIsVerified = Boolean(result.active);

    if (global.memoryStore && global.memoryStore.users) {
      user.gstin = result.gstin;
      user.gstVerificationStatus = newGstStatus;
      user.isVerified = newIsVerified;
      if (result.details) {
        user.gstDetails = result.details;
      }
    } else {
      user.gstin = result.gstin;
      user.gstVerificationStatus = newGstStatus;
      user.isVerified = newIsVerified;
      if (result.details) {
        user.gstDetails = result.details;
      }
      await user.save();
    }

    res.json({
      success: true,
      valid: result.valid,
      found: result.found,
      active: result.active,
      gstVerificationStatus: newGstStatus,
      gstDetails: user.gstDetails || null,
      creditsRemaining: result.creditsRemaining,
      message: result.message,
      data: user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPendingVerifications = async (req, res) => {
  try {
    let pendingListings = [];
    let pendingAuctions = [];

    if (global.memoryStore) {
      pendingListings = global.memoryStore.wasteListings.filter(l => l.status === 'Pending Verification');
      pendingAuctions = global.memoryStore.auctions.filter(a => a.status === 'Pending Verification');
    } else {
      pendingListings = await WasteListing.find({ status: 'Pending Verification' }).populate('seller', 'name organization gstin');
      pendingAuctions = await AuctionListing.find({ status: 'Pending Verification' }).populate('seller', 'name organization gstin');
    }

    res.json({
      success: true,
      data: {
        wasteListings: pendingListings,
        auctions: pendingAuctions
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const verifyWasteListing = async (req, res) => {
  try {
    const { id } = req.params;
    const { approved, rejectionReason } = req.body;

    let listing = null;
    const newStatus = approved ? 'Active' : 'Expired';

    if (global.memoryStore && global.memoryStore.wasteListings) {
      const idx = global.memoryStore.wasteListings.findIndex(l => l._id.toString() === id);
      if (idx !== -1) {
        global.memoryStore.wasteListings[idx].status = newStatus;
        if (rejectionReason) global.memoryStore.wasteListings[idx].rejectionReason = rejectionReason;
        listing = global.memoryStore.wasteListings[idx];
      }
    } else {
      listing = await WasteListing.findById(id);
      if (listing) {
        listing.status = newStatus;
        if (rejectionReason) listing.rejectionReason = rejectionReason;
        await listing.save();
      }
    }

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    res.json({
      success: true,
      message: `Waste listing has been ${approved ? 'Approved and Published' : 'Rejected'}!`,
      data: listing
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const verifyAuctionListing = async (req, res) => {
  try {
    const { id } = req.params;
    const { approved } = req.body;

    let auction = null;
    const newStatus = approved ? 'Active' : 'Cancelled';

    if (global.memoryStore && global.memoryStore.auctions) {
      const idx = global.memoryStore.auctions.findIndex(a => a._id.toString() === id);
      if (idx !== -1) {
        global.memoryStore.auctions[idx].status = newStatus;
        auction = global.memoryStore.auctions[idx];
      }
    } else {
      auction = await AuctionListing.findById(id);
      if (auction) {
        auction.status = newStatus;
        await auction.save();
      }
    }

    if (!auction) {
      return res.status(404).json({ success: false, message: 'Auction not found' });
    }

    res.json({
      success: true,
      message: `Machinery auction has been ${approved ? 'Approved & Scheduled' : 'Cancelled'}!`,
      data: auction
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAdminAnalytics = async (req, res) => {
  try {
    const monthlyGrowth = [
      { month: 'Oct 2025', users: 18, listings: 24, volume: 450000 },
      { month: 'Nov 2025', users: 32, listings: 41, volume: 820000 },
      { month: 'Dec 2025', users: 55, listings: 68, volume: 1450000 },
      { month: 'Jan 2026', users: 89, listings: 105, volume: 2900000 },
      { month: 'Feb 2026', users: 142, listings: 164, volume: 4800000 },
      { month: 'Mar 2026', users: 210, listings: 235, volume: 7200000 }
    ];

    const categoryBreakdown = [
      { name: 'Metals', value: 42, count: 68 },
      { name: 'Plastics', value: 24, count: 39 },
      { name: 'Chemicals & Liquids', value: 16, count: 26 },
      { name: 'Textiles & Fibers', value: 10, count: 16 },
      { name: 'E-Waste', value: 8, count: 13 }
    ];

    res.json({
      success: true,
      data: {
        monthlyGrowth,
        categoryBreakdown
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAdminOverview,
  getAllUsers,
  updateUserStatus,
  verifyUserGst,
  getPendingVerifications,
  verifyWasteListing,
  verifyAuctionListing,
  getAdminAnalytics
};
