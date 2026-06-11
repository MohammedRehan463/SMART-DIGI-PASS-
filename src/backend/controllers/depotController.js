const Application = require('../models/Application');
const User = require('../models/User');
const { generatePass } = require('../utils/generatePass');
const bcrypt = require('bcryptjs');

// @desc    Get applications at depot
// @route   GET /api/depot/applications
// @access  Private (Depot)
exports.getApplications = async (req, res) => {
  try {
    const { status } = req.query;

    const query = {
      status: { $in: ['sent_to_depot', 'payment_requested', 'paid', 'pass_ready', 'pass_downloaded'] }
    };

    if (status) {
      query.status = status;
    }

    // Debug: Log the query
    console.log('[Depot] getApplications query:', JSON.stringify(query));

    const applications = await Application.find(query)
      .populate('userId', 'name email mobile')
      .sort({ submittedAt: -1 })
      .select('-documents.idProof -documents.bonafide'); // Hide ID proof and bonafide from depot

    // Debug: Log the count of applications found
    console.log('[Depot] getApplications found:', applications.length);

    // Further filter to only show photo in documents
    const filteredApplications = applications.map(app => {
      const appObj = app.toObject();
      if (appObj.documents) {
        // Send photo along with signature and stamp for frontend overlay
        appObj.documents = {
          photo: appObj.documents.photo
        };
      }
      // Keep signature, stamp, and verifiedPhoto visible for depot
      return appObj;
    });

    res.status(200).json({
      success: true,
      count: filteredApplications.length,
      applications: filteredApplications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching applications',
      error: error.message
    });
  }
};

// @desc    Get single application
// @route   GET /api/depot/application/:id
// @access  Private (Depot)
exports.getApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('userId', 'name email mobile')
      .select('-documents.idProof -documents.bonafide'); // Hide ID proof and bonafide

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    // Ownership check: depot can only access applications with status in allowed set
    const allowedStatuses = ['sent_to_depot', 'payment_requested', 'paid', 'pass_ready', 'pass_downloaded'];
    if (!allowedStatuses.includes(application.status)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have access to this application.'
      });
    }
    // Filter documents to only show photo
    const appObj = application.toObject();
    if (appObj.documents) {
      // Send photo along with signature and stamp for frontend overlay
      appObj.documents = {
        photo: appObj.documents.photo
      };
    }
    // Keep signature, stamp, and verifiedPhoto visible for depot
    res.status(200).json({
      success: true,
      application: appObj
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching application',
      error: error.message
    });
  }
};

// @desc    Request payment
// @route   PUT /api/depot/application/:id/request-payment
// @access  Private (Depot)
exports.requestPayment = async (req, res) => {
  try {
    const { amount } = req.body;
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    if (application.status !== 'sent_to_depot') {
      return res.status(400).json({
        success: false,
        message: 'Application is not ready for payment request'
      });
    }

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid payment amount is required'
      });
    }

    application.payment.required = true;
    application.payment.amount = amount;
    application.payment.status = 'pending';
    application.status = 'payment_requested';
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Payment requested successfully',
      application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error requesting payment',
      error: error.message
    });
  }
};

// @desc    Generate bus pass
// @route   POST /api/depot/application/:id/generate-pass
// @access  Private (Depot)
exports.generateBusPass = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('userId', 'name email');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    if (application.status !== 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Payment must be completed before generating pass'
      });
    }

    // Check if all required data is present
    if (!application.principalSignature || !application.adminStamp) {
      return res.status(400).json({
        success: false,
        message: 'Missing required signatures or stamps'
      });
    }

    // Generate PDF pass
    const passUrl = await generatePass(application);

    // Calculate validity dates
    const validFrom = new Date();
    let validUntil = new Date();
    
    switch (application.passType) {
      case 'monthly':
        validUntil.setMonth(validUntil.getMonth() + 1);
        break;
      case 'quarterly':
        validUntil.setMonth(validUntil.getMonth() + 3);
        break;
      case 'yearly':
        validUntil.setFullYear(validUntil.getFullYear() + 1);
        break;
    }

    // Update application
    application.finalPassUrl = passUrl;
    application.passGeneratedAt = new Date();
    application.validFrom = validFrom;
    application.validUntil = validUntil;
    application.isExpired = false;
    application.reminderSent = false;
    application.status = 'pass_ready';
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Bus pass generated successfully',
      application,
      passUrl
    });
  } catch (error) {
    console.error('Generate Pass Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating pass',
      error: error.message
    });
  }
};

// @desc    Get statistics
// @route   GET /api/depot/statistics
// @access  Private (Depot)
exports.getStatistics = async (req, res) => {
  try {
    const newApplications = await Application.countDocuments({ 
      status: 'sent_to_depot' 
    });

    const paymentRequested = await Application.countDocuments({ 
      status: 'payment_requested' 
    });

    // Count all applications with status 'paid', 'pass_ready', or 'pass_downloaded' as payment completed
    const paymentCompleted = await Application.countDocuments({ 
      status: { $in: ['paid', 'pass_ready', 'pass_downloaded'] } 
    });

    // Count all applications with status 'pass_ready' or 'pass_downloaded' as pass generated
    const passGenerated = await Application.countDocuments({ 
      status: { $in: ['pass_ready', 'pass_downloaded'] } 
    });

    // Calculate total revenue
    const revenueData = await Application.aggregate([
      {
        $match: {
          'payment.status': 'paid'
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$payment.amount' }
        }
      }
    ]);

    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    res.status(200).json({
      success: true,
      statistics: {
        newApplications,
        paymentRequested,
        paymentCompleted,
        passGenerated,
        totalRevenue
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};

// @desc    Get pass by application ID
// @route   GET /api/depot/pass/:applicationId
// @access  Private (Depot)
exports.getPass = async (req, res) => {
  try {
    const applications = await Application.find(query)
      .populate('userId', 'name email mobile')
      .sort({ submittedAt: -1 })
      .select('-documents.idCard -documents.bonafide'); // Hide ID card and bonafide from depot

    // Further filter to only show application photo in documents
    const filteredApplications = applications.map(app => {
      const appObj = app.toObject();
      if (appObj.documents) {
        // Send application photo along with signature and stamp for frontend overlay
        appObj.documents = {
          application: appObj.documents.application
        };
      }
      // Keep signature, stamp, and verifiedPhoto visible for depot
      return appObj;
    });

    res.status(200).json({
      success: true,
      applications: filteredApplications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching pass',
      error: error.message
    });
  }
};

// @desc    Change depot password
// @route   PUT /api/depot/change-password
// @access  Private (Depot)
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters'
      });
    }

    const user = await User.findById(req.user.id).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash and save new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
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

// @desc    Upload pass to Cloudinary and save URL
// @route   POST /api/depot/application/:id/upload-pass
// @access  Private (Depot)
exports.uploadPass = async (req, res) => {
  try {
    const applicationId = req.params.id;
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    if (!req.file || !req.file.cloudinaryUrl) {
      return res.status(400).json({ success: false, message: 'No file uploaded or Cloudinary error' });
    }

    // Calculate validity dates
    const validFrom = new Date();
    let validUntil = new Date();
    switch (application.passType) {
      case 'monthly':
        validUntil.setMonth(validUntil.getMonth() + 1);
        break;
      case 'quarterly':
        validUntil.setMonth(validUntil.getMonth() + 3);
        break;
      case 'yearly':
        validUntil.setFullYear(validUntil.getFullYear() + 1);
        break;
    }
    application.finalPassUrl = req.file.cloudinaryUrl;
    application.status = 'pass_ready';
    application.passGeneratedAt = new Date();
    application.validFrom = validFrom;
    application.validUntil = validUntil;
    application.isExpired = false;
    await application.save();

    // Send email to student
    const student = await User.findById(application.userId);
    const { sendPassReadyEmail } = require('../utils/sendEmail');
    if (student && student.email) {
      try {
        await sendPassReadyEmail(student, application);
      } catch (err) {
        console.error('Error sending pass ready email:', err);
      }
    }

    res.status(200).json({ success: true, message: 'Pass uploaded and saved', passUrl: application.finalPassUrl });
  } catch (error) {
    console.error('Upload Pass Error:', error);
    res.status(500).json({ success: false, message: 'Error uploading pass' });
  }
};
