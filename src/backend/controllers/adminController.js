// @desc    Get all students registered for admin's college
// @route   GET /api/admin/registered-students
// @access  Private (Admin)
exports.getRegisteredStudents = async (req, res) => {
  try {
    const adminCollegeCode = req.user.collegeCode;
    if (!adminCollegeCode) {
      return res.status(400).json({
        success: false,
        message: 'Admin does not have a college code assigned.'
      });
    }
    const students = await User.find({
      collegeCode: adminCollegeCode,
      role: 'student'
    }, 'name email mobile');

    // For each student, get their latest application and extract roll number
    const Application = require('../models/Application');
    const studentList = await Promise.all(students.map(async (student) => {
      const latestApp = await Application.findOne({ userId: student._id, 'collegeDetails.collegeCode': adminCollegeCode })
        .sort({ createdAt: -1 });
      return {
        name: student.name,
        email: student.email,
        mobile: student.mobile,
        rollno: latestApp?.collegeDetails?.studentId || '-',
        courseYear: latestApp?.collegeDetails?.courseYear || '-'
      };
    }));

    res.status(200).json({
      success: true,
      count: studentList.length,
      students: studentList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching registered students',
      error: error.message
    });
  }
};
// @desc    Send all submitted applications for a college to principal
// @route   PATCH /api/admin/send-all-to-principal/:collegeCode
// @access  Private (Admin)
exports.sendAllToPrincipal = async (req, res) => {
  try {
    const { collegeCode } = req.params;
    const updated = await Application.updateMany(
      {
        'collegeDetails.collegeCode': collegeCode,
        status: 'submitted'
      },
      { $set: { status: 'sent_to_principal' } }
    );
    res.status(200).json({
      success: true,
      message: `Applications for collegeCode ${collegeCode} sent to principal`,
      updatedCount: updated.modifiedCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error sending applications to principal',
      error: error.message
    });
  }
};
const Application = require('../models/Application');
const User = require('../models/User');
const LoginHistory = require('../models/LoginHistory');
const College = require('../models/College');
const { sendEmail } = require('../utils/sendEmail');
const { createCanvas, loadImage, Image } = require('canvas');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// @desc    Get all applications
// @route   GET /api/admin/applications
// @access  Private (Admin)
exports.getAllApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    // Only show applications for the admin's collegeCode
    const adminCollegeCode = req.user.collegeCode;
    const query = { 'collegeDetails.collegeCode': adminCollegeCode };
    console.log('[Admin getAllApplications] Admin:', req.user.email, '| collegeCode:', adminCollegeCode, '| Query:', query);
    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('userId', 'name email mobile')
      .sort({ submittedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Application.countDocuments(query);

    res.status(200).json({
      success: true,
      count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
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
// @route   GET /api/admin/application/:id
// @access  Private (Admin)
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
    // Ownership check: admin can only access applications for their college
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

// @desc    Approve application
// @route   PUT /api/admin/application/:id/approve
// @access  Private (Admin)
exports.approveApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    // Ownership check
    if (application.collegeDetails.collegeCode !== req.user.collegeCode) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have access to this application.'
      });
    }
    if (application.status !== 'submitted') {
      return res.status(400).json({
        success: false,
        message: 'Application cannot be approved at this stage'
      });
    }
    application.status = 'admin_approved';
    await application.save();
    res.status(200).json({
      success: true,
      message: 'Application approved successfully',
      application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error approving application',
      error: error.message
    });
  }
};

// @desc    Reject application
// @route   PUT /api/admin/application/:id/reject
// @access  Private (Admin)
exports.rejectApplication = async (req, res) => {
  try {
    const { reason } = req.body;
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    // Ownership check
    if (application.collegeDetails.collegeCode !== req.user.collegeCode) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have access to this application.'
      });
    }

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason is required'
      });
    }

    application.status = 'rejected';
    application.rejectionReason = reason;
    application.rejectedAt = new Date();
    application.rejectedBy = req.user.id;
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Application rejected',
      application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error rejecting application',
      error: error.message
    });
  }
};

// @desc    Send application to principal
// @route   PUT /api/admin/application/:id/send-to-principal
// @access  Private (Admin)
exports.sendToPrincipal = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    if (application.status !== 'admin_approved') {
      return res.status(400).json({
        success: false,
        message: 'Application must be approved first'
      });
    }

    application.status = 'sent_to_principal';
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Application sent to principal',
      application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error sending to principal',
      error: error.message
    });
  }
};

// @desc    Add stamp to application
// @route   PUT /api/admin/application/:id/add-stamp
// @access  Private (Admin)
exports.addStamp = async (req, res) => {
  try {
    const { stamp } = req.body;
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    if (application.status !== 'principal_signed') {
      return res.status(400).json({
        success: false,
        message: 'Application must be signed by principal first'
      });
    }

    if (!stamp) {
      return res.status(400).json({
        success: false,
        message: 'Stamp image is required'
      });
    }

    // Create composite image with photo, signature, and stamp
    try {
      // Helper function to handle both file paths and data URLs
      const getImagePath = async (imageData, filename) => {
        if (!imageData || typeof imageData !== 'string') {
          throw new Error('Invalid image data');
        }

        console.log(`Raw image data preview: ${imageData.substring(0, 100)}...`);
        console.log(`Image data length: ${imageData.length}`);

        // Handle Cloudinary or remote URLs
        if (/^https?:\/\//.test(imageData)) {
          console.log('Detected as remote URL, downloading...');
          const axios = require('axios');
          const response = await axios.get(imageData, { responseType: 'arraybuffer' });
          const buffer = Buffer.from(response.data, 'binary');
          // Default to PNG for canvas compatibility
          const tempPath = path.join(__dirname, '../uploads/temp', `${filename}.png`);
          const tempDir = path.dirname(tempPath);
          if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
          }
          await sharp(buffer).png().toFile(tempPath);
          console.log(`Downloaded and converted to PNG: ${tempPath}`);
          return tempPath;
        }

        // It's a data URL, convert to file
        let base64Data;
        let ext = 'png';
        
        const dataUrlMatch = imageData.match(/^data:image\/(\w+);base64,(.+)$/);
        if (dataUrlMatch) {
          ext = dataUrlMatch[1] === 'jpeg' ? 'jpg' : dataUrlMatch[1];
          base64Data = dataUrlMatch[2];
          console.log(`Detected image type: ${ext}`);
        } else if (imageData.startsWith('data:image/')) {
          base64Data = imageData.split(',')[1] || imageData.split('base64,')[1];
          if (!base64Data) {
            throw new Error('Cannot extract base64 data');
          }
          console.log('Using default PNG format');
        } else {
          // Assume it's already base64
          base64Data = imageData;
          console.log('Treating as raw base64 data');
        }
        
        // Validate base64 string
        if (!base64Data || base64Data.length < 100) {
          console.error('Base64 data length:', base64Data ? base64Data.length : 0);
          throw new Error('Base64 data too short or invalid');
        }
        
        const buffer = Buffer.from(base64Data, 'base64');
        console.log(`Buffer size: ${buffer.length} bytes`);
        
        if (buffer.length < 100) {
          throw new Error('Image buffer too small');
        }
        
        const tempPath = path.join(__dirname, '../uploads/temp', `${filename}.${ext}`);
        const tempDir = path.dirname(tempPath);
        if (!fs.existsSync(tempDir)) {
          fs.mkdirSync(tempDir, { recursive: true });
        }
        
        await fs.promises.writeFile(tempPath, buffer);
        console.log(`Saved temp file: ${tempPath}`);
        
        const stats = await fs.promises.stat(tempPath);
        console.log(`File size: ${stats.size} bytes`);
        
        // Convert to PNG if not already (canvas doesn't support webp)
        if (ext === 'webp' || ext === 'gif') {
          console.log(`Converting ${ext} to PNG for canvas compatibility...`);
          const pngPath = tempPath.replace(`.${ext}`, '.png');
          await sharp(tempPath).png().toFile(pngPath);
          
          // Delete original
          await fs.promises.unlink(tempPath);
          console.log(`Converted to PNG: ${pngPath}`);
          return pngPath;
        }
        
        return tempPath;
      };

      console.log('Starting image processing...');
      
      console.log('Processing application photo...');
      const photoPath = await getImagePath(application.documents.application, `application_${Date.now()}`);
      
      console.log('Processing signature...');
      const signaturePath = await getImagePath(application.principalSignature, `signature_${Date.now()}`);
      
      console.log('Processing stamp...');
      const stampPath = await getImagePath(stamp, `stamp_${Date.now()}`);

      console.log('Loading images into canvas...');
      const photoImage = await loadImage(photoPath);
      const signatureImage = await loadImage(signaturePath);
      const stampImage = await loadImage(stampPath);

      console.log('Creating composite image...');
      const canvas = createCanvas(photoImage.width, photoImage.height);
      const ctx = canvas.getContext('2d');

      ctx.drawImage(photoImage, 0, 0);

      const signatureHeight = photoImage.height * 0.15;
      const signatureWidth = (signatureImage.width / signatureImage.height) * signatureHeight;
      const stampHeight = photoImage.height * 0.2;
      const stampWidth = (stampImage.width / stampImage.height) * stampHeight;

      const sigX = photoImage.width * 0.05;
      const sigY = photoImage.height - signatureHeight - (photoImage.height * 0.05);
      ctx.drawImage(signatureImage, sigX, sigY, signatureWidth, signatureHeight);

      const stampX = photoImage.width - stampWidth - (photoImage.width * 0.05);
      const stampY = photoImage.height - stampHeight - (photoImage.height * 0.05);
      ctx.drawImage(stampImage, stampX, stampY, stampWidth, stampHeight);

      const verifiedPhotoBase64 = canvas.toDataURL('image/png');
      console.log('Composite image created successfully');
      console.log('Verified photo size:', verifiedPhotoBase64.length, 'characters');
      console.log('Verified photo preview:', verifiedPhotoBase64.substring(0, 100) + '...');

      // Upload composite image to Cloudinary
      const cloudinary = require('../utils/cloudinary');
      const uploadResponse = await cloudinary.uploader.upload(verifiedPhotoBase64, {
        folder: 'verified_photos',
        public_id: `verified_${application._id}_${Date.now()}`,
        overwrite: true,
        resource_type: 'image'
      });
      const verifiedPhotoUrl = uploadResponse.secure_url;
      console.log('Uploaded verified photo to Cloudinary:', verifiedPhotoUrl);

      // Clean up temp files (only if we created them)
      try {
        if (!application.documents.photo.startsWith('/')) {
          await fs.promises.unlink(photoPath);
        }
        if (!application.principalSignature.startsWith('/')) {
          await fs.promises.unlink(signaturePath);
        }
        if (!stamp.startsWith('/')) {
          await fs.promises.unlink(stampPath);
        }
        console.log('Temp files cleaned up');
      } catch (cleanupError) {
        console.error('Cleanup error:', cleanupError);
      }

      application.adminStamp = stamp;
      application.adminStampAddedAt = new Date();
      application.verifiedPhoto = verifiedPhotoUrl;
      application.status = 'stamp_added';
      await application.save();

      console.log('Application updated successfully');
      console.log('Saved verifiedPhoto URL:', application.verifiedPhoto);

      res.status(200).json({
        success: true,
        message: 'Stamp added successfully',
        application
      });
    } catch (imageError) {
      console.error('Image processing error:', imageError);
      return res.status(500).json({
        success: false,
        message: 'Error processing images',
        error: imageError.message
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding stamp',
      error: error.message
    });
  }
};

// @desc    Send application to depot
// @route   PUT /api/admin/application/:id/send-to-depot
// @access  Private (Admin)
exports.sendToDepot = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    if (application.status !== 'stamp_added') {
      return res.status(400).json({
        success: false,
        message: 'Application must have stamp added first'
      });
    }

    application.status = 'sent_to_depot';
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Application sent to depot',
      application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error sending to depot',
      error: error.message
    });
  }
};

// @desc    Get statistics
// @route   GET /api/admin/statistics
// @access  Private (Admin)
exports.getStatistics = async (req, res) => {
  try {
    const adminCollegeCode = req.user.collegeCode;
    const matchStage = { $match: { 'collegeDetails.collegeCode': adminCollegeCode } };

    // Debug log
    console.log('[Admin getStatistics] Admin:', req.user.email, '| collegeCode:', adminCollegeCode);

    const pipeline = [matchStage];
    pipeline.push({
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    });

    const stats = await Application.aggregate(pipeline);
    const totalApplications = await Application.countDocuments({ 'collegeDetails.collegeCode': adminCollegeCode });

    // Debug log
    console.log('[Admin getStatistics] Stats:', stats, '| Total:', totalApplications);

    res.status(200).json({
      success: true,
      totalApplications,
      statistics: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};

// @desc    Create Principal Account
// @route   POST /api/admin/create-principal
// @access  Private (Admin)
exports.createPrincipal = async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body;

    // Validate inputs
    if (!name || !email || !mobile || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Get admin's college info
    const adminUser = await User.findById(req.user.id).populate('collegeId');
    if (!adminUser || !adminUser.collegeId) {
      return res.status(400).json({
        success: false,
        message: 'Admin college information not found'
      });
    }

    // Create principal user
    const principal = await User.create({
      name,
      email,
      mobile,
      password,
      role: 'principal',
      collegeCode: adminUser.collegeCode,
      collegeId: adminUser.collegeId._id,
      emailVerified: true,
      isActive: true,
      accountStatus: 'active',
      securityQuestion: 'principal',
      securityAnswer: 'principal'
    });

    // Send credentials email
    try {
      await sendEmail({
        email: principal.email,
        subject: 'Principal Account Created - Smart Pass System',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #1e40af;">Principal Account Created</h2>
            <p>Dear ${principal.name},</p>
            <p>Your Principal account has been created for ${adminUser.collegeId.collegeName}.</p>
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Email:</strong> ${principal.email}</p>
              <p><strong>Password:</strong> ${password}</p>
              <p><strong>Role:</strong> Principal</p>
            </div>
            <p style="color: #ef4444;"><strong>Important:</strong> Please change your password after first login.</p>
            <p><a href="http://localhost:3000/login" style="background: #1e40af; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Login Now</a></p>
          </div>
        `
      });
    } catch (emailError) {
      console.error('Failed to send principal credentials email:', emailError);
    }

    res.status(201).json({
      success: true,
      message: 'Principal account created successfully',
      principal: {
        id: principal._id,
        name: principal.name,
        email: principal.email,
        role: principal.role
      }
    });
  } catch (error) {
    console.error('Create Principal Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating principal account',
      error: error.message
    });
  }
};

// @desc    Create Additional Admin Account
// @route   POST /api/admin/create-admin
// @access  Private (Admin)
exports.createAdmin = async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body;

    // Validate inputs
    if (!name || !email || !mobile || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Get admin's college info
    const adminUser = await User.findById(req.user.id).populate('collegeId');
    if (!adminUser || !adminUser.collegeId) {
      return res.status(400).json({
        success: false,
        message: 'Admin college information not found'
      });
    }

    // Create admin user
    const newAdmin = await User.create({
      name,
      email,
      mobile,
      password,
      role: 'admin',
      collegeCode: adminUser.collegeCode,
      collegeId: adminUser.collegeId._id,
      emailVerified: true,
      isActive: true,
      accountStatus: 'active',
      securityQuestion: 'admin',
      securityAnswer: 'admin'
    });

    // Send credentials email
    try {
      await sendEmail({
        email: newAdmin.email,
        subject: 'Admin Account Created - Smart Pass System',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #1e40af;">Admin Account Created</h2>
            <p>Dear ${newAdmin.name},</p>
            <p>Your Admin account has been created for ${adminUser.collegeId.collegeName}.</p>
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Email:</strong> ${newAdmin.email}</p>
              <p><strong>Password:</strong> ${password}</p>
              <p><strong>Role:</strong> Admin</p>
            </div>
            <p style="color: #ef4444;"><strong>Important:</strong> Please change your password after first login.</p>
            <p><a href="http://localhost:3000/login" style="background: #1e40af; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Login Now</a></p>
          </div>
        `
      });
    } catch (emailError) {
      console.error('Failed to send admin credentials email:', emailError);
    }

    res.status(201).json({
      success: true,
      message: 'Admin account created successfully',
      admin: {
        id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role
      }
    });
  } catch (error) {
    console.error('Create Admin Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating admin account',
      error: error.message
    });
  }
};

// @desc    Change Password
// @route   PUT /api/admin/change-password
// @access  Private (Admin)
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters'
      });
    }

    // Get user with password field
    const user = await User.findById(req.user.id).select('+password');

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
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
    console.error('Change Password Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: error.message
    });
  }
};

// @desc    Get Login History
// @route   GET /api/admin/login-history
// @access  Private (Admin)
exports.getLoginHistory = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    // Get admin's college info
    const adminUser = await User.findById(req.user.id);
    if (!adminUser || !adminUser.collegeId) {
      return res.status(400).json({
        success: false,
        message: 'Admin college information not found'
      });
    }

    // Get all users from the same college
    const collegeUsers = await User.find({ collegeId: adminUser.collegeId }).select('_id');
    const userIds = collegeUsers.map(u => u._id);

    // Get login history for all college users
    const history = await LoginHistory.find({ userId: { $in: userIds } })
      .populate('userId', 'name email role')
      .sort({ loginTime: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await LoginHistory.countDocuments({ userId: { $in: userIds } });

    res.status(200).json({
      success: true,
      count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      history
    });
  } catch (error) {
    console.error('Get Login History Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching login history',
      error: error.message
    });
  }
};

// @desc    Get College Staff (Admins & Principal)
// @route   GET /api/admin/college-staff
// @access  Private (Admin)
exports.getCollegeStaff = async (req, res) => {
  try {
    // Get admin's college info
    const adminUser = await User.findById(req.user.id);
    if (!adminUser || !adminUser.collegeId) {
      return res.status(400).json({
        success: false,
        message: 'Admin college information not found'
      });
    }

    // Get all admins and principals from the same college
    const staff = await User.find({
      collegeId: adminUser.collegeId,
      role: { $in: ['admin', 'principal'] }
    }).select('name email mobile role isActive createdAt');

    res.status(200).json({
      success: true,
      count: staff.length,
      staff
    });
  } catch (error) {
    console.error('Get College Staff Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching college staff',
      error: error.message
    });
  }
};
