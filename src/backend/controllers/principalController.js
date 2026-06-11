// @desc    Change principal password
// @route   POST /api/principal/change-password
// @access  Private (Principal)
exports.changePassword = async (req, res) => {
  try {
    const principalId = req.user._id;
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Missing required fields.' });
    }
    const User = require('../models/User');
    const principal = await User.findById(principalId).select('+password');
    if (!principal) {
      return res.status(404).json({ success: false, message: 'Principal not found.' });
    }
    // Check current password
    const isMatch = await principal.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }
    principal.password = newPassword;
    await principal.save();
    res.status(200).json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error changing password', error: error.message });
  }
};
const Application = require('../models/Application');

// @desc    Get applications pending signature
// @route   GET /api/principal/applications
// @access  Private (Principal)
exports.getApplications = async (req, res) => {
  try {

    const principalCollegeCode = req.user.collegeCode;
    const applications = await Application.find({ 
      status: { $in: ['sent_to_principal', 'principal_signed', 'stamp_added', 'sent_to_depot'] },
      'collegeDetails.collegeCode': principalCollegeCode
    })
      .populate('userId', 'name email mobile')
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications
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
// @route   GET /api/principal/application/:id
// @access  Private (Principal)
exports.getApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('userId', 'name email mobile');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    // Ownership check: principal can only access applications for their college
    if (application.collegeDetails.collegeCode !== req.user.collegeCode) {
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

// @desc    Sign application
// @route   PUT /api/principal/application/:id/sign
// @access  Private (Principal)
exports.signApplication = async (req, res) => {
  try {
    const { signature } = req.body;
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    if (application.status !== 'sent_to_principal') {
      return res.status(400).json({
        success: false,
        message: 'Application is not ready for signature'
      });
    }

    if (!signature) {
      return res.status(400).json({
        success: false,
        message: 'Signature is required'
      });
    }

    // Validate signature format (Base64)
    if (!signature.startsWith('data:image')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid signature format'
      });
    }

    application.principalSignature = signature;
    application.principalSignedAt = new Date();
    application.status = 'principal_signed';
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Application signed successfully',
      application
    });
  } catch (error) {
    console.error('Sign Application Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error signing application',
      error: error.message
    });
  }
};

// @desc    Get statistics
// @route   GET /api/principal/statistics
// @access  Private (Principal)
exports.getStatistics = async (req, res) => {
  try {

    const principalCollegeCode = req.user.collegeCode;
    const pendingSignature = await Application.countDocuments({ 
      status: 'sent_to_principal',
      'collegeDetails.collegeCode': principalCollegeCode
    });

    const signed = await Application.countDocuments({ 
      status: { $in: ['principal_signed', 'stamp_added', 'sent_to_depot', 'payment_requested', 'paid', 'pass_ready'] },
      'collegeDetails.collegeCode': principalCollegeCode
    });

    res.status(200).json({
      success: true,
      statistics: {
        pendingSignature,
        signed,
        total: pendingSignature + signed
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
