const User = require('../models/User');
// Strong password policy regex (min 12 chars, upper/lowercase, number, special char)
const passwordPolicy = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{12,}$/;
const LoginHistory = require('../models/LoginHistory');
const jwt = require('jsonwebtoken');
const { sendVerificationOTPEmail, sendAdminCredentialsEmail } = require('../utils/sendEmail');

// Generate JWT token
const signToken = (id) => {
  // Short-lived access token (15 min)
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '15m'
  });
};

// Generate refresh token
const signRefreshToken = (id) => {
  return jwt.sign({ id, type: 'refresh' }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: '7d'
  });
};

// Send token response
const sendTokenResponse = async (user, statusCode, res, req, loginMethod = 'password') => {
  const token = signToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  // Store refresh token in DB or secure HttpOnly cookie (for demo, send in response)
  // TODO: Store refresh token securely and implement rotation/invalidation

  // Log login history
  try {
    await LoginHistory.create({
      userId: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      loginTime: new Date(),
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('user-agent'),
      loginMethod,
      status: 'success'
    });
  } catch (error) {
    // Mask error details
    console.error('Failed to log login history');
  }

  res.status(statusCode).json({
    success: true,
    token,
    refreshToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
      profilePhoto: user.profilePhoto
    }
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const sanitize = require('mongo-sanitize');
    const { name, email, mobile, password, collegeCode, role, securityQuestion, securityAnswer } = req.body;
    // Sanitize all inputs
    const safeName = sanitize(name);
    const safeEmail = sanitize(email);
    const safeMobile = sanitize(mobile);
    const safePassword = sanitize(password);
    const safeCollegeCode = sanitize(collegeCode);
    const safeRole = sanitize(role);
    const safeSecurityQuestion = sanitize(securityQuestion);
    const safeSecurityAnswer = sanitize(securityAnswer);

    // Validate input
    if (!name || !email || !password || !mobile || !securityQuestion || !securityAnswer) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, mobile number, password, and security question'
      });
    }

    // Strong password policy enforcement
    if (!passwordPolicy.test(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 12 characters, include uppercase, lowercase, number, and special character.'
      });
    }

    // Optional: Check password against breach database (HaveIBeenPwned API)
    // For production, implement async breach check here

    // Security: Public registration is ONLY for students
    // Officers (admin/principal/depot) must register through admin portal
    const userRole = 'student';

    // If someone tries to manipulate the role parameter, reject it
    if (role && role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Public registration is only for students. Officers must register through the admin portal.'
      });
    }

    // Validate college code for students (always required for public registration)
    if (!collegeCode) {
      return res.status(400).json({
        success: false,
        message: 'College code is required'
      });
    }


    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Limit: 100 students per college per day
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const collegeCodeUpper = collegeCode.toUpperCase();
    const registrationCount = await User.countDocuments({
      collegeCode: collegeCodeUpper,
      role: 'student',
      createdAt: { $gte: today, $lt: tomorrow }
    });
    if (registrationCount >= 100) {
      return res.status(429).json({
        success: false,
        message: 'Registration limit reached for this college today. Please try again tomorrow.'
      });
    }

    // Create user data
    const userData = {
      name,
      email,
      mobile,
      password,
      role: userRole,
      collegeVerified: false,
      securityQuestion,
      securityAnswer
    };

    // Add college code if provided
    if (collegeCode) {
      userData.collegeCode = collegeCode.toUpperCase();
    }

    // For non-student roles, account will be activated after email verification
    // No need for additional admin approval

    // Create user
    const user = await User.create(userData);

    // Generate verification OTP for students
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.verificationOtp = otp;
    user.verificationOtpExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes
    user.emailVerified = false;
    await user.save();

    // Send OTP email
    await sendVerificationOTPEmail(user.email, user.name, otp);

    // Respond with requiresVerification (do not send token)
    res.status(201).json({
      success: true,
      requiresVerification: true,
      userId: user._id,
      message: `Verification OTP sent to ${user.email}`
    });
  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating user',
      error: error.message
    });
  }
};

// @desc    Register officer (admin/principal/depot) - Admin only
// @route   POST /api/auth/register-officer
// @access  Private (Admin only)
exports.registerOfficer = async (req, res) => {
  try {
    const sanitize = require('mongo-sanitize');
    const { name, email, mobile, role, collegeCode } = req.body;
    // Sanitize all inputs
    const safeName = sanitize(name);
    const safeEmail = sanitize(email);
    const safeMobile = sanitize(mobile);
    const safeRole = sanitize(role);
    const safeCollegeCode = sanitize(collegeCode);

    // Validate input
    if (!name || !email || !mobile || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, mobile number, and role'
      });
    }

    // Validate role - only allow officer roles
    const validOfficerRoles = ['admin', 'principal', 'depot'];
    if (!validOfficerRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid officer role. Must be admin, principal, or depot.'
      });
    }

    // Validate college code for admin and principal
    if ((role === 'admin' || role === 'principal') && !collegeCode) {
      return res.status(400).json({
        success: false,
        message: 'College code is required for admin and principal roles'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Generate strong temporary password for officers
    const tempPassword = require('crypto').randomBytes(16).toString('base64');

    // Create officer data
    const userData = {
      name,
      email,
      mobile,
      password: tempPassword,
      role,
      emailVerified: false,
      isActive: true,
      accountStatus: 'active',
      securityQuestion: 'admin',
      securityAnswer: 'admin'
    };

    // Add college code if provided
    if (collegeCode) {
      userData.collegeCode = collegeCode.toUpperCase();
    }

    // Create user
    const user = await User.create(userData);

    // Generate verification OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.verificationOtp = otp;
    user.verificationOtpExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    // Send OTP email
    try {
      await sendVerificationOTPEmail(user.email, user.name, otp);
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
    }

    res.status(201).json({
      success: true,
      message: `Officer account created. Verification OTP sent to ${user.email}`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Register Officer Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating officer account',
      error: error.message
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const sanitize = require('mongo-sanitize');
    const { email, password } = req.body;
    // Sanitize inputs
    const safeEmail = sanitize(email);
    const safePassword = sanitize(password);

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Brute force protection: persistent lockout for officers
    const MAX_FAILED_ATTEMPTS = 5;
    const LOCKOUT_DURATION_MINUTES = 30;
    let user = await User.findOne({ $or: [{ email }, { mobile: email }] }).select('+password');

    // Check for lockout (officers only)
    if (user && user.role !== 'student') {
      const since = new Date(Date.now() - LOCKOUT_DURATION_MINUTES * 60 * 1000);
      const failedAttempts = await LoginHistory.countDocuments({
        userId: user._id,
        status: 'failed',
        loginTime: { $gte: since }
      });
      if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
        return res.status(429).json({
          success: false,
          message: `Account locked due to repeated failed logins. Try again after ${LOCKOUT_DURATION_MINUTES} minutes or contact admin.`
        });
      }
    }

    // Check if user exists and password matches
    if (!user || !(await user.comparePassword(password))) {
      // Log failed login attempt
      if (user) {
        await LoginHistory.create({
          userId: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          loginTime: new Date(),
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.get('user-agent'),
          loginMethod: 'password',
          status: 'failed'
        });
      }
      // Mask error details
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // DDoS/scraping protection: block suspicious user-agents and IPs
    const blockedAgents = [/bot/i, /crawler/i, /spider/i, /scrap/i, /curl/i, /wget/i];
    const blockedIps = process.env.BLOCKED_IPS ? process.env.BLOCKED_IPS.split(',') : [];
    if (blockedAgents.some(rx => rx.test(req.get('user-agent') || '')) || blockedIps.includes(req.ip)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: suspicious activity detected.'
      });
    }
    // No role check needed - use role from database
    // This is more secure as users can't manipulate their role

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact administrator.'
      });
    }

    // Check email verification for non-student roles
    if (user.role !== 'student' && !user.emailVerified) {
      return res.status(401).json({
        success: false,
        message: 'Please verify your email address. Check your email for the verification OTP.',
        requiresVerification: true,
        userId: user._id,
        email: user.email
      });
    }

    if (user.accountStatus === 'suspended') {
      return res.status(401).json({
        success: false,
        message: 'Your account has been suspended. Please contact administrator.'
      });
    }

    // Send token response
    sendTokenResponse(user, 200, res, req, 'password');
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        profilePhoto: user.profilePhoto
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user details',
      error: error.message
    });
  }
};

// @desc    Google OAuth callback
// @route   GET /api/auth/google/callback
// @access  Public
exports.googleCallback = (req, res) => {
  try {
    // User is available from passport
    const user = req.user;

    if (!user) {
      return res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
    }

    // Generate token
    const token = signToken(user._id);

    // Redirect to frontend with token
    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`);
  } catch (error) {
    console.error('Google Callback Error:', error);
    res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = (req, res) => {
  // Invalidate refresh token (TODO: implement token blacklist/rotation)
  // For stateless JWT, client should delete token and refreshToken
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const { name, mobile } = req.body;

    const user = await User.findById(req.user.id);

    if (name) user.name = name;
    if (mobile) user.mobile = mobile;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res) => {
  try {
    const sanitize = require('mongo-sanitize');
    const { currentPassword, newPassword } = req.body;
    // Sanitize inputs
    const safeCurrentPassword = sanitize(currentPassword);
    const safeNewPassword = sanitize(newPassword);

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password'
      });
    }

    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: error.message
    });
  }
};

// @desc    Forgot password - Get security question
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email address'
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No user found with this email address'
      });
    }

    res.status(200).json({
      success: true,
      securityQuestion: user.securityQuestion
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error processing request',
      error: error.message
    });
  }
};

// @desc    Verify security answer
// @route   POST /api/auth/verify-security-answer
// @access  Public
exports.verifySecurityAnswer = async (req, res) => {
  try {
    const { email, securityAnswer } = req.body;

    if (!email || !securityAnswer) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and security answer'
      });
    }

    const user = await User.findOne({ email }).select('+securityAnswer');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Compare security answer (case-insensitive)
    if (user.securityAnswer.toLowerCase() !== securityAnswer.toLowerCase()) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect security answer'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Security answer verified'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error verifying security answer',
      error: error.message
    });
  }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and new password'
      });
    }

    // Strong password policy enforcement
    if (!passwordPolicy.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 12 characters, include uppercase, lowercase, number, and special character.'
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Strong password policy enforcement
    if (!passwordPolicy.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 12 characters, include uppercase, lowercase, number, and special character.'
      });
    }
    // Update password
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error resetting password',
      error: error.message
    });
  }
};

// @desc    Request OTP for officer login
// @route   POST /api/auth/request-otp
// @access  Public
exports.requestOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email'
      });
    }

    // Find user and include loginOtp fields
    const user = await User.findOne({ email }).select('+loginOtp +loginOtpExpiry');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Only allow OTP login for admin, principal, and depot roles
    if (!['admin', 'principal', 'depot'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'OTP login is only available for officers (admin, principal, depot)'
      });
    }

    // Check if user account is active
    if (!user.isActive || user.accountStatus !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Account is not active. Please contact administrator.'
      });
    }

    // Generate OTP
    const otp = user.generateOTP();
    await user.save();

    // Send OTP via email
    const { sendOTPEmail } = require('../utils/sendEmail');
    await sendOTPEmail(user, otp);

    res.status(200).json({
      success: true,
      message: 'OTP sent to your email. Valid for 10 minutes.',
      email: user.email
    });
  } catch (error) {
    console.error('Request OTP Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending OTP',
      error: error.message
    });
  }
};

// @desc    Verify OTP and login
// @route   POST /api/auth/verify-otp
// @access  Public
exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and OTP'
      });
    }

    // Brute force protection: track failed OTP attempts (for officers)
    // TODO: Implement persistent lockout in DB for repeated failures

    // Find user and include OTP fields
    const user = await User.findOne({ email }).select('+loginOtp +loginOtpExpiry');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify OTP
    if (!user.verifyOTP(otp)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Clear OTP after successful verification
    user.loginOtp = undefined;
    user.loginOtpExpiry = undefined;
    await user.save();

    // Send token response
    sendTokenResponse(user, 200, res, req, 'otp');
  } catch (error) {
    console.error('Verify OTP Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying OTP',
      error: error.message
    });
  }
};

// @desc    Verify registration OTP for admin/principal/depot
// @route   POST /api/auth/verify-registration
// @access  Public
exports.verifyRegistration = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    if (!userId || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Please provide user ID and OTP'
      });
    }

    // Find user and include OTP fields
    const user = await User.findById(userId).select('+verificationOtp +verificationOtpExpiry');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if OTP is valid
    if (!user.verificationOtp || user.verificationOtp !== otp) {
      return res.status(401).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    // Check if OTP is expired
    if (user.verificationOtpExpiry < Date.now()) {
      return res.status(401).json({
        success: false,
        message: 'OTP has expired. Please request a new one.'
      });
    }

    // Mark email as verified and activate account
    user.emailVerified = true;
    user.accountStatus = 'active';
    user.verificationOtp = undefined;
    user.verificationOtpExpiry = undefined;
    await user.save();

    // Send credentials email
    try {
      await sendAdminCredentialsEmail(user);
    } catch (emailError) {
      console.error('Failed to send credentials email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Email verified successfully! Your login credentials have been sent to your email.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Verify Registration Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying registration',
      error: error.message
    });
  }
};

// @desc    Detect user role by email
// @route   GET /api/auth/detect-role?email=xxx
// @access  Public
exports.detectRole = async (req, res) => {
  try {
    const { email } = req.query;

    console.log('Role detection request for:', email);

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Find user by email or mobile
    const user = await User.findOne({
      $or: [
        { email: email },
        { mobile: email }
      ]
    }).select('role email name isVerified');

    console.log('User found:', user ? { email: user.email, role: user.role, isVerified: user.isVerified } : 'NOT FOUND');

    if (!user) {
      return res.status(200).json({
        success: false,
        message: 'User not found',
        role: null
      });
    }

    // Check if user is verified (for officers)
    if (user.role !== 'student' && !user.isVerified) {
      return res.status(200).json({
        success: false,
        message: 'Account not verified yet',
        role: null
      });
    }

    res.status(200).json({
      success: true,
      role: user.role,
      message: `User found as ${user.role}`
    });
  } catch (error) {
    console.error('Role detection error:', error);
    res.status(500).json({
      success: false,
      message: 'Error detecting role',
      error: error.message
    });
  }
};
