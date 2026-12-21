const mongoose = require('mongoose');

const termsAcceptanceSchema = new mongoose.Schema({
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  orderNumber: {
    type: String,
    required: true
  },
  listingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WasteListing'
  },
  termsVersion: {
    type: String,
    required: true,
    default: 'v2.4-2026'
  },
  termsAccepted: {
    type: Boolean,
    required: true,
    default: true
  },
  ipAddress: {
    type: String,
    default: '127.0.0.1'
  },
  userAgent: {
    type: String,
    default: 'Unknown'
  },
  acceptedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('TermsAcceptance', termsAcceptanceSchema);
