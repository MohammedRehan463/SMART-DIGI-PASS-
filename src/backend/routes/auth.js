const express = require('express');
const passport = require('passport');
const rateLimit = require('express-rate-limit');
const {
  register,
  registerOfficer,
  login,
  getMe,
  googleCallback,
  logout,
  updateProfile,
  changePassword,
  forgotPassword,
  verifySecurityAnswer,
  resetPassword,
  requestOTP,
  verifyOTP,
  verifyRegistration,
  detectRole
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Student login rate limiter: max 3 attempts per 15 minutes
const studentLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3,
  message: {
    success: false,
    message: 'Too many login attempts. Account locked for 15 minutes.'
  },
  keyGenerator: (req) => {
    return req.body.email || req.ip;
  },
  skipSuccessfulRequests: true
});

// Role detection (public route)
router.get('/detect-role', detectRole);

// Regular auth routes
router.post('/register', register); // Public - Students only
router.post('/register-officer', protect, authorize('admin'), registerOfficer); // Admin only - Officers
router.post('/verify-registration', verifyRegistration);
router.post('/login', studentLoginLimiter, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// Password recovery routes
router.post('/forgot-password', forgotPassword);
router.post('/verify-security-answer', verifySecurityAnswer);
router.post('/reset-password', resetPassword);

// OTP authentication routes (for officers)
router.post('/request-otp', requestOTP);
router.post('/verify-otp', verifyOTP);

// Google OAuth routes (students only)
router.get('/google', (req, res, next) => {
  // Only allow if not logged in or if user is a student
  if (req.isAuthenticated() && req.user && req.user.role !== 'student') {
    return res.status(403).json({ success: false, message: 'Google login is for students only.' });
  }
  passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});

router.get('/google/callback',
  passport.authenticate('google', { 
    failureRedirect: '/login',
    session: true
  }),
  (req, res, next) => {
    // Only allow if user is a student
    if (req.user && req.user.role !== 'student') {
      req.logout(() => {
        return res.redirect(`${process.env.FRONTEND_URL}/login?error=not_student`);
      });
    } else {
      googleCallback(req, res, next);
    }
  }
);

module.exports = router;
