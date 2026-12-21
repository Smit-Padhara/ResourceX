const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    default: () => 'ORD-' + Math.floor(100000 + Math.random() * 900000)
  },
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  itemType: {
    type: String,
    enum: ['Waste', 'Auction'],
    required: true
  },
  wasteListing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WasteListing',
    default: null
  },
  auctionListing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AuctionListing',
    default: null
  },
  quantity: {
    type: Number,
    default: 1
  },
  totalAmount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['Placed', 'Verified', 'Confirmed', 'In Transit', 'Completed', 'Cancelled'],
    default: 'Placed'
  },
  escrowStatus: {
    type: String,
    enum: ['Pending Deposit', 'Held In Escrow', 'Released To Seller', 'Refunded'],
    default: 'Pending Deposit'
  },
  shippingAddress: {
    address: String,
    city: String,
    state: String,
    pincode: String
  },
  termsAcceptance: {
    accepted: {
      type: Boolean,
      required: true,
      default: false
    },
    termsVersion: {
      type: String,
      required: true,
      default: 'v2.4-2026'
    },
    acceptedAt: {
      type: Date,
      default: Date.now
    },
    buyerIp: String,
    userAgent: String
  },
  charges: {
    materialSubtotal: Number,
    estimatedGst: Number,
    escrowFee: Number,
    total: Number
  },
  statusHistory: [{
    status: String,
    updatedAt: { type: Date, default: Date.now },
    note: String
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Order', orderSchema);
