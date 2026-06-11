const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema({
  collegeName: {
    type: String,
    required: true,
    trim: true
  },
  collegeCode: {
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
  principalName: {
    type: String,
    trim: true
  },
  establishedYear: {
    type: Number
  },
  website: {
    type: String,
    trim: true
  },
  affiliatedUniversity: {
    type: String,
    trim: true
  },
  // Admin who manages this college
  collegeAdminId: {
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
collegeSchema.index({ collegeCode: 1 });
collegeSchema.index({ isActive: 1 });

module.exports = mongoose.model('College', collegeSchema);
