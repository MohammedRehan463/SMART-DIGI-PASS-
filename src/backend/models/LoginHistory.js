const mongoose = require('mongoose');

const loginHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  email: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  role: {
    type: String,
    required: true
  },
  loginTime: {
    type: Date,
    default: Date.now
  },
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  },
  deviceInfo: {
    browser: String,
    os: String,
    device: String
  },
  loginMethod: {
    type: String,
    enum: ['password', 'otp', 'google'],
    default: 'password'
  },
  status: {
    type: String,
    enum: ['success', 'failed'],
    default: 'success'
  }
}, {
  timestamps: true
});

// Index for faster queries
loginHistorySchema.index({ userId: 1, loginTime: -1 });
loginHistorySchema.index({ email: 1, loginTime: -1 });

module.exports = mongoose.model('LoginHistory', loginHistorySchema);
