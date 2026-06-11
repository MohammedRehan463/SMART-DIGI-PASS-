const mongoose = require('mongoose');

const collegeRequestSchema = new mongoose.Schema({
  // College Information
  collegeName: {
    type: String,
    required: true,
    trim: true
  },
  collegeCode: {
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
  principalName: {
    type: String,
    required: true,
    trim: true
  },
  establishedYear: {
    type: Number,
    required: true
  },
  affiliatedUniversity: {
    type: String,
    required: true,
    trim: true
  },
  website: {
    type: String,
    trim: true
  },
  
  // Admin Information (who will manage this college)
  adminName: {
    type: String,
    required: true,
    trim: true
  },
  adminEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  adminMobile: {
    type: String,
    required: true,
    trim: true
  },
  
  // Documents (URLs/paths to uploaded files)
  documents: {
    registrationCertificate: String,
    affiliationCertificate: String,
    addressProof: String,
    authorizationLetter: String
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
  
  // Created College (if approved)
  collegeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'College'
  },
  
  // Created Admin User (if approved)
  adminUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for faster queries
collegeRequestSchema.index({ status: 1 });
collegeRequestSchema.index({ collegeCode: 1 });
collegeRequestSchema.index({ adminEmail: 1 });

module.exports = mongoose.model('CollegeRequest', collegeRequestSchema);
