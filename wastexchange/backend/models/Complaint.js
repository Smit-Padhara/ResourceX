const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  complaintNumber: {
    type: String,
    unique: true,
    default: () => 'CMP-' + Math.floor(100000 + Math.random() * 900000)
  },
  complainant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  complainantRole: {
    type: String,
    enum: ['user', 'admin', 'Buyer', 'Industry', 'Admin'],
    default: 'user',
    required: true
  },
  targetUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  targetRole: {
    type: String,
    enum: ['user', 'admin', 'Buyer', 'Industry', 'Platform', 'Other', 'Admin'],
    default: 'Other'
  },
  targetName: {
    type: String,
    required: [true, 'Target party name or organization is required'],
    trim: true
  },
  targetEmail: {
    type: String,
    trim: true,
    default: ''
  },
  targetPhone: {
    type: String,
    trim: true,
    default: ''
  },
  relatedOrder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    default: null
  },
  relatedOrderNumber: {
    type: String,
    trim: true,
    default: ''
  },
  category: {
    type: String,
    required: [true, 'Complaint category is required'],
    trim: true
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: [true, 'Problem description is required'],
    trim: true
  },
  status: {
    type: String,
    enum: ['Pending', 'In Review', 'Resolved', 'Dismissed'],
    default: 'Pending'
  },
  adminNotes: {
    type: String,
    default: ''
  },
  resolution: {
    type: String,
    default: ''
  },
  resolvedAt: {
    type: Date,
    default: null
  },
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Complaint', complaintSchema);
