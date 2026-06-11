const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please provide email'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email'
    ]
  },
  mobile: {
    type: String,
    required: function() {
      return this.role !== 'student'; // Optional for students
    },
    trim: true
  },
  collegeCode: {
    type: String,
    required: function() {
      // Only required for admin and principal
      return this.role === 'admin' || this.role === 'principal';
    },
    trim: true,
    uppercase: true
  },
  // Reference to College (for admin/principal)
  collegeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'College'
  },
  // Reference to Depot (for depot officers)
  depotId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Depot'
  },
  collegeVerified: {
    type: Boolean,
    default: false
  },
  password: {
    type: String,
    required: [true, 'Please provide password'],
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['student', 'admin', 'principal', 'depot', 'master-college', 'master-depot'],
    default: 'student'
  },
  googleId: {
    type: String,
    sparse: true
  },
  securityQuestion: {
    type: String
  },
  securityAnswer: {
    type: String,
    select: false
  },
  profilePhoto: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  accountStatus: {
    type: String,
    enum: ['active', 'pending_approval', 'suspended'],
    default: 'active'
  },
  loginOtp: {
    type: String,
    select: false
  },
  loginOtpExpiry: {
    type: Date,
    select: false
  },
  verificationOtp: {
    type: String,
    select: false
  },
  verificationOtpExpiry: {
    type: Date,
    select: false
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  createdAt: {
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

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

// Generate OTP
userSchema.methods.generateOTP = function() {
  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Hash OTP before saving
  const crypto = require('crypto');
  this.loginOtp = crypto.createHash('sha256').update(otp).digest('hex');
  
  // Set OTP expiry to 10 minutes
  this.loginOtpExpiry = Date.now() + 10 * 60 * 1000;
  
  return otp;
};

// Verify OTP
userSchema.methods.verifyOTP = function(candidateOTP) {
  const crypto = require('crypto');
  const hashedOTP = crypto.createHash('sha256').update(candidateOTP).digest('hex');
  
  // Check if OTP matches and is not expired
  return this.loginOtp === hashedOTP && this.loginOtpExpiry > Date.now();
};

// Update timestamp
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('User', userSchema);
