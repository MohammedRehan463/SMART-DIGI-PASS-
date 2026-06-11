const CollegeRequest = require('../models/CollegeRequest');
const DepotRequest = require('../models/DepotRequest');
const College = require('../models/College');
const Depot = require('../models/Depot');
const User = require('../models/User');
const { sendCollegeCredentialsEmail, sendDepotCredentialsEmail } = require('../utils/sendEmail');

// @desc    Get all college requests
// @route   GET /api/master-college/requests
// @access  Private (Master College Admin only)
exports.getCollegeRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const requests = await CollegeRequest.find(filter)
      .sort({ createdAt: -1 })
      .populate('reviewedBy', 'name email');

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error('Get College Requests Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching college requests',
      error: error.message
    });
  }
};

// @desc    Approve college request
// @route   POST /api/master-college/approve/:requestId
// @access  Private (Master College Admin only)
exports.approveCollegeRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await CollegeRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'College request not found'
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'This request has already been processed'
      });
    }

    // Generate random password for admin
    const tempPassword = Math.random().toString(36).slice(-10) + '@Aa1';

    // Create College
    const college = await College.create({
      collegeName: request.collegeName,
      collegeCode: request.collegeCode,
      registrationNumber: request.registrationNumber,
      address: request.address,
      contactEmail: request.contactEmail,
      contactPhone: request.contactPhone,
      principalName: request.principalName,
      establishedYear: request.establishedYear,
      affiliatedUniversity: request.affiliatedUniversity,
      website: request.website,
      approvedBy: req.user.id,
      approvedAt: Date.now()
    });

    // Create College Admin User
    const adminUser = await User.create({
      name: request.adminName,
      email: request.adminEmail,
      mobile: request.adminMobile,
      password: tempPassword,
      role: 'admin',
      collegeCode: request.collegeCode,
      collegeId: college._id,
      emailVerified: true,
      isActive: true,
      accountStatus: 'active',
      securityQuestion: 'admin',
      securityAnswer: 'admin'
    });

    // Update college with admin ID
    college.collegeAdminId = adminUser._id;
    await college.save();

    // Update request
    request.status = 'approved';
    request.reviewedBy = req.user.id;
    request.reviewedAt = Date.now();
    request.collegeId = college._id;
    request.adminUserId = adminUser._id;
    await request.save();

    // Send credentials email
    try {
      await sendCollegeCredentialsEmail({
        name: request.adminName,
        email: request.adminEmail,
        collegeName: request.collegeName,
        collegeCode: request.collegeCode,
        password: tempPassword
      });
    } catch (emailError) {
      console.error('Failed to send credentials email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'College request approved and credentials sent to admin email',
      college,
      adminUser: {
        id: adminUser._id,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.role
      }
    });
  } catch (error) {
    console.error('Approve College Request Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error approving college request',
      error: error.message
    });
  }
};

// @desc    Reject college request
// @route   POST /api/master-college/reject/:requestId
// @access  Private (Master College Admin only)
exports.rejectCollegeRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { reason } = req.body;

    const request = await CollegeRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'College request not found'
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'This request has already been processed'
      });
    }

    request.status = 'rejected';
    request.reviewedBy = req.user.id;
    request.reviewedAt = Date.now();
    request.rejectionReason = reason || 'No reason provided';
    await request.save();

    res.status(200).json({
      success: true,
      message: 'College request rejected',
      request
    });
  } catch (error) {
    console.error('Reject College Request Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting college request',
      error: error.message
    });
  }
};

// @desc    Get all depot requests
// @route   GET /api/master-depot/requests
// @access  Private (Master Depot Admin only)
exports.getDepotRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const requests = await DepotRequest.find(filter)
      .sort({ createdAt: -1 })
      .populate('reviewedBy', 'name email');

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error('Get Depot Requests Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching depot requests',
      error: error.message
    });
  }
};

// @desc    Approve depot request
// @route   POST /api/master-depot/approve/:requestId
// @access  Private (Master Depot Admin only)
exports.approveDepotRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await DepotRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Depot request not found'
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'This request has already been processed'
      });
    }

    // Generate random password for officer
    const tempPassword = Math.random().toString(36).slice(-10) + '@Aa1';

    // Create Depot
    const depot = await Depot.create({
      depotName: request.depotName,
      depotCode: request.depotCode,
      registrationNumber: request.registrationNumber,
      transportAuthority: request.transportAuthority,
      address: request.address,
      contactEmail: request.contactEmail,
      contactPhone: request.contactPhone,
      region: request.region,
      servicedDistricts: request.servicedDistricts,
      approvedBy: req.user.id,
      approvedAt: Date.now()
    });

    // Create Depot Officer User
    const officerUser = await User.create({
      name: request.officerName,
      email: request.officerEmail,
      mobile: request.officerMobile,
      password: tempPassword,
      role: 'depot',
      depotId: depot._id,
      collegeCode: null,
      emailVerified: true,
      isActive: true,
      accountStatus: 'active',
      securityQuestion: 'depot',
      securityAnswer: 'depot'
    });

    // Update depot with officer ID
    depot.depotOfficerId = officerUser._id;
    await depot.save();

    // Update request
    request.status = 'approved';
    request.reviewedBy = req.user.id;
    request.reviewedAt = Date.now();
    request.depotId = depot._id;
    request.officerUserId = officerUser._id;
    await request.save();

    // Send credentials email
    try {
      await sendDepotCredentialsEmail({
        name: request.officerName,
        email: request.officerEmail,
        depotName: request.depotName,
        depotCode: request.depotCode,
        password: tempPassword
      });
    } catch (emailError) {
      console.error('Failed to send credentials email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Depot request approved and credentials sent to officer email',
      depot,
      officerUser: {
        id: officerUser._id,
        name: officerUser.name,
        email: officerUser.email,
        role: officerUser.role
      }
    });
  } catch (error) {
    console.error('Approve Depot Request Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error approving depot request',
      error: error.message
    });
  }
};

// @desc    Reject depot request
// @route   POST /api/master-depot/reject/:requestId
// @access  Private (Master Depot Admin only)
exports.rejectDepotRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { reason } = req.body;

    const request = await DepotRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Depot request not found'
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'This request has already been processed'
      });
    }

    request.status = 'rejected';
    request.reviewedBy = req.user.id;
    request.reviewedAt = Date.now();
    request.rejectionReason = reason || 'No reason provided';
    await request.save();

    res.status(200).json({
      success: true,
      message: 'Depot request rejected',
      request
    });
  } catch (error) {
    console.error('Reject Depot Request Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting depot request',
      error: error.message
    });
  }
};

