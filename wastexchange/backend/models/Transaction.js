const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  payer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  payee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['Escrow Protection', 'Bank Wire Transfer', 'UPI Industrial', 'Letter of Credit'],
    default: 'Escrow Protection'
  },
  transactionRef: {
    type: String,
    default: () => 'TXN-' + Math.floor(10000000 + Math.random() * 90000000)
  },
  status: {
    type: String,
    enum: ['Pending', 'Held In Escrow', 'Completed', 'Refunded', 'Failed'],
    default: 'Held In Escrow'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Transaction', transactionSchema);
