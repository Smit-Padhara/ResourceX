const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    select: false
  },
  organization: {
    type: String,
    required: [true, 'Organization is required'],
    trim: true
  },
  gstin: {
    type: String,
    trim: true,
    uppercase: true,
    default: '24AAACG1234A1Z5'
  },
  gstVerificationStatus: {
    type: String,
    enum: ['Verified', 'Pending Verification', 'Rejected'],
    default: 'Verified'
  },
  gstDetails: {
    legalName: { type: String, default: null },
    tradeName: { type: String, default: null },
    status: { type: String, default: null },
    taxpayerType: { type: String, default: null },
    registrationDate: { type: String, default: null },
    cancellationDate: { type: String, default: null },
    stateCode: { type: String, default: null },
    address: { type: String, default: null },
    pincode: { type: String, default: null },
    blockStatus: { type: String, default: null },
    verifiedAt: { type: Date, default: null },
    verificationSource: { type: String, default: null }
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'Admin'],
    default: 'user',
    required: [true, 'Role is required']
  },
  isVerified: {
    type: Boolean,
    default: function() {
      return this.role === 'admin' || this.role === 'Admin'; // Admins auto-verified
    }
  },
  isSuspended: {
    type: Boolean,
    default: false
  },
  location: {
    type: String,
    default: 'Ahmedabad, Gujarat'
  },
  contactPhone: {
    type: String,
    default: '+91 98765 43210'
  },
  procurementPreferences: [{
    type: String
  }],
  avatar: {
    type: String,
    default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
  },
  securityQuestions: [{
    questionId: {
      type: String,
      required: true
    },
    question: {
      type: String,
      required: true
    },
    answerHash: {
      type: String,
      required: true,
      select: false
    }
  }],
  securityQuestionAttempts: {
    type: Number,
    default: 0,
    select: false
  },
  securityQuestionLockUntil: {
    type: Date,
    select: false
  },
  resetPasswordToken: {
    type: String,
    select: false,
    index: true
  },
  resetPasswordExpire: {
    type: Date,
    select: false
  },
  passwordChangedAt: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);
