const mongoose = require('mongoose');

const depotSchema = new mongoose.Schema({
  depotName: {
    type: String,
    required: true,
    trim: true
  },
  depotCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  registrationNumber: {
    type: String,
    required: true,
    trim: true
  },
  transportAuthority: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  contactEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  contactPhone: {
    type: String,
    required: true,
    trim: true
  },
  region: {
    type: String,
    trim: true
  },
  servicedDistricts: [{
    type: String,
    trim: true
  }],
  // Depot officer who manages this depot
  depotOfficerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
depotSchema.index({ depotCode: 1 });
depotSchema.index({ isActive: 1 });

module.exports = mongoose.model('Depot', depotSchema);
