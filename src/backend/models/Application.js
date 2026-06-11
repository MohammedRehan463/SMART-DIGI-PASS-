const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
  applicationId: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  personalDetails: {
    fullName: {
      type: String,
      required: true
    },
    dateOfBirth: {
      type: Date,
      required: true
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      required: true
    },
    address: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    mobile: {
      type: String,
      required: true
    }
  },
  collegeDetails: {
    collegeName: {
      type: String,
      required: true
    },
    courseYear: {
      type: String,
      required: true
    },
    studentId: {
      type: String,
      required: true
    },
    collegeCode: {
      type: String
    }
  },
  route: {
    from: {
      type: String,
      required: true
    },
    to: {
      type: String,
      required: true
    }
  },
    passType: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly'],
      required: true
    },
    // ...existing code...
    // Add a new status for downloaded
  applicationType: {
    type: String,
    enum: ['fresh', 'renewal'],
    default: 'fresh',
    required: true
  },
  // ...existing code...
  // Add a new status for downloaded
  previousApplicationId: {
    type: String,
    default: null
  },
  validFrom: {
    type: Date,
    default: null
  },
  validUntil: {
    type: Date,
    default: null
  },
  isExpired: {
    type: Boolean,
    default: false
  },
  reminderSent: {
    type: Boolean,
    default: false
  },
  documents: {
    application: {
      type: String,
      required: true
    },
    idCard: {
      type: String,
      required: true
    },
    bonafide: {
      type: String,
      required: true
    }
  },
  principalSignature: {
    type: String,
    default: null
  },
  principalSignedAt: {
    type: Date
  },
  adminStamp: {
    type: String,
    default: null
  },
  adminStampAddedAt: {
    type: Date
  },
  verifiedPhoto: {
    type: String,
    default: null
  },
  payment: {
    required: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending'
    },
    amount: {
      type: Number,
      default: 0
    },
    paymentId: {
      type: String,
      default: null
    },
    orderId: {
      type: String,
      default: null
    },
    paidAt: {
      type: Date
    }
  },
  finalPassUrl: {
    type: String,
    default: null
  },
  downloadCount: {
    type: Number,
    default: 0
  },
  passGeneratedAt: {
    type: Date
  },
  qrCode: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: [
      'submitted',
      'admin_approved',
      'rejected',
      'sent_to_principal',
      'principal_signed',
      'stamp_added',
      'sent_to_depot',
      'payment_requested',
      'paid',
      'pass_ready',
      'pass_downloaded'
    ],
    default: 'submitted',
    index: true
  },
  rejectionReason: {
    type: String,
    default: null
  },
  rejectedAt: {
    type: Date
  },
  rejectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  statusHistory: [{
    status: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  submittedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Add status to history before saving
applicationSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    this.statusHistory.push({
      status: this.status,
      timestamp: new Date()
    });
  }
  this.updatedAt = Date.now();
  next();
});

// Index for faster queries
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ applicationId: 1 });

module.exports = mongoose.model('Application', applicationSchema);
