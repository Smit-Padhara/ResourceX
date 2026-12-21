const mongoose = require('mongoose');

const auctionListingSchema = new mongoose.Schema({
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  machineName: {
    type: String,
    required: [true, 'Machine name is required'],
    trim: true
  },
  specifications: {
    type: String,
    required: [true, 'Specifications are required']
  },
  condition: {
    type: String,
    enum: ['New', 'Like New', 'Good', 'Fair'],
    required: [true, 'Condition is required']
  },
  usageHours: {
    type: Number,
    required: [true, 'Usage hours is required'],
    min: 0
  },
  photos: [{
    type: String
  }],
  reservePrice: {
    type: Number,
    required: [true, 'Reserve price is required'],
    min: 0
  },
  minBidIncrement: {
    type: Number,
    default: 1000
  },
  currentHighestBid: {
    type: Number,
    default: 0
  },
  winningBidder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  startTime: {
    type: Date,
    required: [true, 'Start time is required']
  },
  endTime: {
    type: Date,
    required: [true, 'End time is required']
  },
  status: {
    type: String,
    enum: ['Pending Verification', 'Scheduled', 'Active', 'Ended', 'Cancelled'],
    default: 'Pending Verification'
  },
  location: {
    city: { type: String, default: 'Vadodara' },
    state: { type: String, default: 'Gujarat' }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('AuctionListing', auctionListingSchema);
