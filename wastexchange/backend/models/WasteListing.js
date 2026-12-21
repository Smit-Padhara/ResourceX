const mongoose = require('mongoose');

const wasteListingSchema = new mongoose.Schema({
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  wasteType: {
    type: String,
    required: [true, 'Waste type is required'],
    enum: ['Metals', 'Plastics', 'Chemicals & Liquids', 'Textiles & Fibers', 'Paper & Cardboard', 'Rubber & Tyres', 'E-Waste', 'Biomass & Organic', 'Glass', 'Wood Waste', 'Construction & Demolition', 'Household & Recyclable', 'Other']
  },
  condition: {
    type: String,
    default: 'Raw Scrap'
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: 1
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: ['kg', 'ton', 'liters', 'barrels', 'pieces', 'meters']
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  location: {
    city: { type: String, default: 'Ahmedabad' },
    state: { type: String, default: 'Gujarat' },
    address: { type: String, default: 'GIDC Industrial Estate, Sector 4' },
    lat: { type: Number, default: 23.0225 },
    lng: { type: Number, default: 72.5714 }
  },
  askingPrice: {
    type: Number,
    required: [true, 'Asking price is required'],
    min: 0
  },
  openToOffers: {
    type: Boolean,
    default: true
  },
  images: [{
    type: String
  }],
  status: {
    type: String,
    enum: ['Draft', 'Pending Verification', 'Active', 'Sold', 'Expired'],
    default: 'Pending Verification'
  },
  rejectionReason: {
    type: String,
    default: ''
  },
  viewsCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('WasteListing', wasteListingSchema);
