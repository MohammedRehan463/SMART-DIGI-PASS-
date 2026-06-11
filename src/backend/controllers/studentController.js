const Application = require('../models/Application');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Validate required Razorpay environment variables at startup
if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  throw new Error('RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET environment variables must be set. Refusing to start Razorpay integration.');
}

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// @desc    Submit bus pass application
// @route   POST /api/student/apply
// @access  Private (Student)
exports.submitApplication = async (req, res) => {
    // Debug: log received files
    console.log('FILES RECEIVED:', req.files);
  try {
    // Check if student already has an application
    const existingApp = await Application.findOne({ userId: req.user._id });
    
    if (existingApp) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending application'
      });
    }

    // Extract form data
    const {
      fullName, dateOfBirth, gender, address, email, mobile,
      collegeName, courseYear, studentId,
      routeFrom, routeTo, passType
    } = req.body;


    // Get collegeCode from user (student)
    const collegeCode = req.user.collegeCode;
    if (!collegeCode) {
      console.error('Submit Application Error: Student user missing collegeCode:', req.user.email, req.user._id);
      return res.status(400).json({
        success: false,
        message: 'Your college code is missing. Please contact support.'
      });
    }

    // Validate required fields
    if (!fullName || !dateOfBirth || !gender || !address || !email || !mobile ||
        !collegeName || !courseYear || !studentId ||
        !routeFrom || !routeTo || !passType) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if files are uploaded
    if (!req.files || !req.files.application || !req.files.idCard || !req.files.bonafide) {
      return res.status(400).json({
        success: false,
        message: 'Please upload all required documents'
      });
    }

    // Generate unique application ID
    const applicationId = 'APP' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();

    // Debug: log file objects to verify cloudinaryUrl
    console.log('Application file:', req.files.application[0]);
    console.log('ID Card file:', req.files.idCard[0]);
    console.log('Bonafide file:', req.files.bonafide[0]);

    // Use cloudinaryUrl if present, else fallback to publicId (for debugging)
    const applicationUrl = req.files.application[0].cloudinaryUrl || req.files.application[0].cloudinaryPublicId;
    const idCardUrl = req.files.idCard[0].cloudinaryUrl || req.files.idCard[0].cloudinaryPublicId;
    const bonafideUrl = req.files.bonafide[0].cloudinaryUrl || req.files.bonafide[0].cloudinaryPublicId;

    const application = await Application.create({
      applicationId,
      userId: req.user._id,
      personalDetails: {
        fullName,
        dateOfBirth,
        gender,
        address,
        email,
        mobile
      },
      collegeDetails: {
        collegeName,
        courseYear,
        studentId,
        collegeCode
      },
      route: {
        from: routeFrom,
        to: routeTo
      },
      passType,
      documents: {
        application: applicationUrl,
        idCard: idCardUrl,
        bonafide: bonafideUrl
      },
      status: 'submitted'
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application
    });
  } catch (error) {
    console.error('Submit Application Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting application',
      error: error.message
    });
  }
};

// @desc    Get student's application
// @route   GET /api/student/application
// @access  Private (Student)
exports.getMyApplication = async (req, res) => {
  try {
    const application = await Application.findOne({ userId: req.user._id });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'No application found'
      });
    }
    // Ownership check: student can only access their own application
    if (application.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have access to this application.'
      });
    }
    res.status(200).json({
      success: true,
      application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching application',
      error: error.message
    });
  }
};

// @desc    Get all applications for student (history)
// @route   GET /api/student/applications
// @access  Private (Student)
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user._id }).sort({ submittedAt: -1 });
    res.status(200).json({ success: true, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching applications', error: error.message });
  }
};

// @desc    Update application (before approval)
// @route   PUT /api/student/application
// @access  Private (Student)
exports.updateApplication = async (req, res) => {
  try {
    const application = await Application.findOne({ userId: req.user._id });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'No application found'
      });
    }
    // Ownership check
    if (application.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have access to this application.'
      });
    }
    // Can only update if status is 'submitted'
    if (application.status !== 'submitted') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update application after it has been processed'
      });
    }
    const { personalDetails, collegeDetails, route, passType, documents } = req.body;
    if (personalDetails) application.personalDetails = personalDetails;
    if (collegeDetails) application.collegeDetails = collegeDetails;
    if (route) application.route = route;
    if (passType) application.passType = passType;
    if (documents) application.documents = documents;
    await application.save();
    res.status(200).json({
      success: true,
      message: 'Application updated successfully',
      application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating application',
      error: error.message
    });
  }
};

// @desc    Initiate payment order
// @route   POST /api/student/payment/initiate
// @access  Private (Student)
exports.initiatePayment = async (req, res) => {
  try {
    const application = await Application.findOne({ userId: req.user._id });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    if (application.status !== 'payment_requested') {
      return res.status(400).json({
        success: false,
        message: 'Application is not ready for payment'
      });
    }

    if (!application.payment.amount || application.payment.amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment amount'
      });
    }

    // Create Razorpay order
    const options = {
      amount: application.payment.amount * 100, // Convert to paise
      currency: 'INR',
      receipt: application.applicationId,
      notes: {
        applicationId: application.applicationId,
        userId: req.user._id.toString(),
        passType: application.passType
      }
    };

    const order = await razorpay.orders.create(options);

    // Save order ID
    application.payment.orderId = order.id;
    await application.save();

    res.status(200).json({
      success: true,
      order: {
        orderId: order.id,
        amount: application.payment.amount,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID
      }
    });
  } catch (error) {
    console.error('Payment Initiation Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error initiating payment',
      error: error.message
    });
  }
};

// @desc    Verify payment
// @route   POST /api/student/payment/verify
// @access  Private (Student)
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature, applicationId } = req.body;

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing payment details'
      });
    }

    // Verify signature
    const text = razorpay_order_id + '|' + razorpay_payment_id;
    const generated_signature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex');

    if (generated_signature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed. Invalid signature.'
      });
    }

    // Find application and update
    const application = await Application.findOne({
      userId: req.user._id,
      'payment.orderId': razorpay_order_id
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Update payment status
    application.payment.status = 'paid';
    application.payment.paymentId = razorpay_payment_id;
    application.payment.paidAt = new Date();
    application.status = 'paid';
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      application
    });
  } catch (error) {
    console.error('Payment Verification Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment',
      error: error.message
    });
  }
};

// @desc    Download bus pass
// @route   GET /api/student/pass/download
// @access  Private (Student)
exports.downloadPass = async (req, res) => {
  try {
    const application = await Application.findOne({ userId: req.user._id });
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    if (application.status !== 'pass_ready') {
      return res.status(400).json({ success: false, message: 'Pass is not ready yet' });
    }
    if (!application.finalPassUrl) {
      return res.status(400).json({ success: false, message: 'Pass file not found' });
    }

    // Download from Cloudinary and pipe to response
    const fileUrl = application.finalPassUrl;
    const https = require('https');
    const http = require('http');
    const urlModule = require('url');
    const urlObj = urlModule.parse(fileUrl);
    const protocol = urlObj.protocol === 'https:' ? https : http;

    // Get extension and set correct content type
    let ext = path.extname(urlObj.pathname).toLowerCase();
    if (!ext) ext = '.pdf';
    const fileName = `bus-pass-${application.applicationId}${ext}`;
    let contentType = 'application/octet-stream';
    if (ext === '.pdf') contentType = 'application/pdf';
    else if (ext === '.jpg' || ext === '.jpeg') contentType = 'image/jpeg';
    else if (ext === '.png') contentType = 'image/png';
    else if (ext === '.gif') contentType = 'image/gif';
    else if (ext === '.webp') contentType = 'image/webp';

    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Type', contentType);

    protocol.get(fileUrl, (fileRes) => {
      if (fileRes.statusCode !== 200) {
        return res.status(404).json({ success: false, message: 'File not found on Cloudinary' });
      }
      fileRes.pipe(res);
    }).on('error', (err) => {
      console.error('Cloudinary download error:', err);
      res.status(500).json({ success: false, message: 'Error downloading file from Cloudinary' });
    });
  } catch (error) {
    console.error('Download pass error:', error);
    res.status(500).json({ success: false, message: 'Error downloading pass', error: error.message });
  }
};
