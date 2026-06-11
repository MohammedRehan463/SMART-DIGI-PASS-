const mongoose = require('mongoose');

const depotRequestSchema = new mongoose.Schema({
  // Depot Information
  depotName: {
    type: String,
    required: true,
    trim: true
  },
  depotCode: {
    type: String,
    required: true,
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
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true }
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
    required: true,
    trim: true
  },
  servicedDistricts: [{
    type: String,
    trim: true
  }],
  
  // Depot Officer Information
  officerName: {
    type: String,
    required: true,
    trim: true
  },
  officerEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  officerMobile: {
    type: String,
    required: true,
    trim: true
  },
  officerDesignation: {
    type: String,
    required: true,
    trim: true
  },
  officerEmployeeId: {
    type: String,
    required: true,
    trim: true
  },
  
  // Documents (URLs/paths to uploaded files)
  documents: {
    registrationCertificate: String,
    authorizationLetter: String,
    officerIdProof: String,
    addressProof: String
  },
  
  // Request Status
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  
  // Master Admin Actions
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },
  rejectionReason: {
    type: String,
    trim: true
  },
  
  // Created Depot (if approved)
  depotId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Depot'
  },
  
  // Created Depot Officer User (if approved)
  officerUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for faster queries
depotRequestSchema.index({ status: 1 });
depotRequestSchema.index({ depotCode: 1 });
depotRequestSchema.index({ officerEmail: 1 });

module.exports = mongoose.model('DepotRequest', depotRequestSchema);
