const AuctionListing = require('../models/AuctionListing');
const Bid = require('../models/Bid');
const Order = require('../models/Order');
const Notification = require('../models/Notification');

// @desc    Get all active/scheduled machinery auctions
// @route   GET /api/auctions
// @access  Public
const getAuctions = async (req, res) => {
  try {
    let auctions = [];
    if (global.memoryStore && global.memoryStore.auctions) {
      auctions = global.memoryStore.auctions;
    } else {
      auctions = await AuctionListing.find().populate('seller', 'name organization location').sort({ endTime: 1 });
    }

    if (global.memoryStore) {
      auctions = auctions.map(item => {
        const sellerObj = global.memoryStore.users.find(u => u._id.toString() === (item.seller._id || item.seller).toString());
        return {
          ...item,
          seller: sellerObj ? { name: sellerObj.name, organization: sellerObj.organization, location: sellerObj.location } : item.seller
        };
      });
    }

    res.json({ success: true, count: auctions.length, data: auctions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single auction with bid history
// @route   GET /api/auctions/:id
// @access  Public
const getAuctionById = async (req, res) => {
  try {
    const { id } = req.params;
    let auction = null;
    let bids = [];

    if (global.memoryStore && global.memoryStore.auctions) {
      auction = global.memoryStore.auctions.find(a => a._id.toString() === id);
      if (auction) {
        bids = (global.memoryStore.bids || []).filter(b => b.auction.toString() === id).sort((a,b) => b.amount - a.amount);
        const sellerObj = global.memoryStore.users.find(u => u._id.toString() === (auction.seller._id || auction.seller).toString());
        auction = {
          ...auction,
          seller: sellerObj ? { name: sellerObj.name, organization: sellerObj.organization, location: sellerObj.location } : auction.seller
        };
      }
    } else {
      auction = await AuctionListing.findById(id).populate('seller', 'name organization location');
      if (auction) {
        bids = await Bid.find({ auction: id }).populate('buyer', 'name organization').sort({ amount: -1 });
      }
    }

    if (!auction) {
      return res.status(404).json({ success: false, message: 'Auction listing not found' });
    }

    res.json({
      success: true,
      data: {
        auction,
        bids
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new machinery auction listing
// @route   POST /api/auctions
// @access  Private (Industry)
const createAuction = async (req, res) => {
  try {
    const { machineName, specifications, condition, usageHours, photos, reservePrice, minBidIncrement, startTime, endTime } = req.body;

    if (!machineName || !specifications || !condition || usageHours === undefined || !reservePrice || !startTime || !endTime) {
      return res.status(400).json({ success: false, message: 'Please provide all required machine auction parameters' });
    }

    const defaultPhotos = photos && photos.length > 0 ? photos : [
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800'
    ];

    const auctionData = {
      _id: '66d200000000000000' + Math.floor(100000 + Math.random() * 900000),
      seller: req.user._id,
      machineName,
      specifications,
      condition,
      usageHours: Number(usageHours),
      photos: defaultPhotos,
      reservePrice: Number(reservePrice),
      minBidIncrement: Number(minBidIncrement || 1000),
      currentHighestBid: 0,
      winningBidder: null,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      status: 'Pending Verification',
      location: req.body.location || { city: 'Vadodara', state: 'Gujarat' },
      createdAt: new Date()
    };

    let newAuction = auctionData;
    try {
      newAuction = await AuctionListing.create({
        ...auctionData,
        seller: req.user._id
      });
    } catch (e) {
      if (global.memoryStore) {
        global.memoryStore.auctions.unshift(auctionData);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Machinery auction listing created and submitted for Admin verification!',
      data: newAuction
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Place bid on auction with deterministic rules
// @route   POST /api/auctions/:id/bid
// @access  Private (Buyer)
const placeBid = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;

    if (!amount || isNaN(amount)) {
      return res.status(400).json({ success: false, message: 'Please specify a valid numeric bid amount' });
    }

    const bidAmount = Number(amount);

    // Rule 1: Verified users can bid
    const isAdmin = (req.user.role || '').toLowerCase() === 'admin';
    if (!req.user.isVerified && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Your account is pending admin verification before bidding is enabled.' });
    }

    let auction = null;
    if (global.memoryStore && global.memoryStore.auctions) {
      auction = global.memoryStore.auctions.find(a => a._id.toString() === id);
    } else {
      auction = await AuctionListing.findById(id);
    }

    if (!auction) {
      return res.status(404).json({ success: false, message: 'Auction not found' });
    }

    // A user cannot bid on their own auction
    const auctionSellerId = (auction.seller?._id || auction.seller)?.toString();
    if (auctionSellerId === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot place bids on your own auction.' });
    }

    // Rule 2: Check auction status & timing
    if (auction.status !== 'Active') {
      return res.status(400).json({ success: false, message: `Auction is currently '${auction.status}' and not open for bidding.` });
    }

    const now = new Date();
    if (new Date(auction.endTime) < now) {
      return res.status(400).json({ success: false, message: 'Auction has already ended.' });
    }

    // Rule 3: Bid must be > current highest + min increment
    const minRequiredBid = auction.currentHighestBid > 0 
      ? auction.currentHighestBid + (auction.minBidIncrement || 1000) 
      : auction.reservePrice;

    if (bidAmount < minRequiredBid) {
      return res.status(400).json({ 
        success: false, 
        message: `Your bid ₹${bidAmount.toLocaleString()} is insufficient. Minimum required bid is ₹${minRequiredBid.toLocaleString()} (Current: ₹${auction.currentHighestBid.toLocaleString()} + Min Step: ₹${(auction.minBidIncrement || 1000).toLocaleString()}).` 
      });
    }

    // Rule 4: Auto Time Extension if bid placed within 5 minutes of closing
    const timeRemainingMs = new Date(auction.endTime).getTime() - now.getTime();
    let extended = false;
    if (timeRemainingMs < 5 * 60 * 1000) { // less than 5 mins left
      const newEndTime = new Date(new Date(auction.endTime).getTime() + 5 * 60 * 1000);
      auction.endTime = newEndTime;
      extended = true;
    }

    // Record bid
    auction.currentHighestBid = bidAmount;
    auction.winningBidder = req.user._id;

    const newBidObj = {
      _id: '66d250000000000000' + Math.floor(100000 + Math.random() * 900000),
      auction: id,
      buyer: req.user._id,
      amount: bidAmount,
      bidTime: new Date(),
      isWinningBid: true
    };

    if (global.memoryStore) {
      global.memoryStore.bids.unshift({
        ...newBidObj,
        buyer: { name: req.user.name, organization: req.user.organization }
      });
    } else {
      await Bid.create(newBidObj);
      await auction.save();
    }

    res.json({
      success: true,
      message: extended 
        ? `Bid of ₹${bidAmount.toLocaleString()} placed! Auction time extended by 5 minutes due to anti-sniping rule!` 
        : `Bid of ₹${bidAmount.toLocaleString()} placed successfully! You are now the highest bidder.`,
      data: {
        auction,
        bid: newBidObj
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAuctions,
  getAuctionById,
  createAuction,
  placeBid
};
