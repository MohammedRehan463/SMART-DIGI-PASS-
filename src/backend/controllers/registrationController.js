const CollegeRequest = require('../models/CollegeRequest');
const DepotRequest = require('../models/DepotRequest');
const College = require('../models/College');
const Depot = require('../models/Depot');
const User = require('../models/User');
const { sendCollegeCredentialsEmail, sendDepotCredentialsEmail } = require('../utils/sendEmail');

// @desc    Submit college registration request
// @route   POST /api/registration/college
// @access  Public
exports.submitCollegeRequest = async (req, res) => {
  try {
    const {
      collegeName,
      collegeCode,
      registrationNumber,
      address,
      contactEmail,
      contactPhone,
      principalName,
      establishedYear,
      affiliatedUniversity,
      website,
      adminName,
      adminEmail,
      adminMobile,
      documents
    } = req.body;

    // Validate required fields
    if (!collegeName || !collegeCode || !registrationNumber || !adminName || !adminEmail || !adminMobile) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if college code already exists in requests or colleges
    const existingRequest = await CollegeRequest.findOne({ 
      collegeCode: collegeCode.toUpperCase(),
      status: { $in: ['pending', 'approved'] }
    });
    
    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'A request with this college code already exists'
      });
    }

    const existingCollege = await College.findOne({ collegeCode: collegeCode.toUpperCase() });
    if (existingCollege) {
      return res.status(400).json({
        success: false,
        message: 'This college code is already registered'
      });
    }

    // Check if admin email already exists
    const existingUser = await User.findOne({ email: adminEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'This email is already registered'
      });
    }

    // Create college request
    const collegeRequest = await CollegeRequest.create({
      collegeName,
      collegeCode: collegeCode.toUpperCase(),
      registrationNumber,
      address,
      contactEmail,
      contactPhone,
      principalName,
      establishedYear,
      affiliatedUniversity,
      website,
      adminName,
      adminEmail,
      adminMobile,
      documents,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'College registration request submitted successfully. You will receive credentials via email once approved.',
      requestId: collegeRequest._id
    });
  } catch (error) {
    console.error('Submit College Request Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting college registration request',
      error: error.message
    });
  }
};

// @desc    Submit depot registration request
// @route   POST /api/registration/depot
// @access  Public
exports.submitDepotRequest = async (req, res) => {
  try {
    const {
      depotName,
      depotCode,
      registrationNumber,
      transportAuthority,
      address,
      contactEmail,
      contactPhone,
      region,
      servicedDistricts,
      officerName,
      officerEmail,
      officerMobile,
      officerDesignation,
      officerEmployeeId,
      documents
    } = req.body;

    // Validate required fields
    if (!depotName || !depotCode || !registrationNumber || !transportAuthority || 
        !officerName || !officerEmail || !officerMobile || !officerEmployeeId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if depot code already exists
    const existingRequest = await DepotRequest.findOne({ 
      depotCode: depotCode.toUpperCase(),
      status: { $in: ['pending', 'approved'] }
    });
    
    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'A request with this depot code already exists'
      });
    }

    const existingDepot = await Depot.findOne({ depotCode: depotCode.toUpperCase() });
    if (existingDepot) {
      return res.status(400).json({
        success: false,
        message: 'This depot code is already registered'
      });
    }

    // Check if officer email already exists
    const existingUser = await User.findOne({ email: officerEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'This email is already registered'
      });
    }

    // Create depot request
    const depotRequest = await DepotRequest.create({
      depotName,
      depotCode: depotCode.toUpperCase(),
      registrationNumber,
      transportAuthority,
      address,
      contactEmail,
      contactPhone,
      region,
      servicedDistricts,
      officerName,
      officerEmail,
      officerMobile,
      officerDesignation,
      officerEmployeeId,
      documents,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Depot registration request submitted successfully. You will receive credentials via email once approved.',
      requestId: depotRequest._id
    });
  } catch (error) {
    console.error('Submit Depot Request Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting depot registration request',
      error: error.message
    });
  }
};
