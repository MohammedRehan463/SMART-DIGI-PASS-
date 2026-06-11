const express = require('express');
const router = express.Router();
const cloudinary = require('../utils/cloudinary');
const { protect, authorize } = require('../middleware/auth');
// Secure endpoint to generate signed Cloudinary URL for private file access (admin)
router.post('/file-url', protect, authorize('admin'), async (req, res) => {
  try {
    const { publicId } = req.body;
    if (!publicId) {
      return res.status(400).json({ success: false, message: 'Missing publicId' });
    }
    // Only allow access to files owned by the admin or permitted (implement ownership check as needed)
    // Generate signed URL (expires in 60s)
    const url = cloudinary.url(publicId, {
      type: 'private',
      resource_type: 'auto',
      sign_url: true,
      expires_at: Math.floor(Date.now() / 1000) + 60
    });
    res.status(200).json({ success: true, url });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error generating file URL' });
  }
});
const {
  getAllApplications,
  getApplication,
  approveApplication,
  rejectApplication,
  sendToPrincipal,
  addStamp,
  sendToDepot,
  getStatistics,
  createPrincipal,
  createAdmin,
  changePassword,
  getLoginHistory,
  getCollegeStaff
} = require('../controllers/adminController');

// All routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// Statistics
router.get('/statistics', getStatistics);

// Application routes
router.get('/applications', getAllApplications);
router.get('/application/:id', getApplication);
router.put('/application/:id/approve', approveApplication);
router.put('/application/:id/reject', rejectApplication);
router.put('/application/:id/send-to-principal', sendToPrincipal);
router.put('/application/:id/add-stamp', addStamp);
router.put('/application/:id/send-to-depot', sendToDepot);

// User management routes
router.post('/create-principal', createPrincipal);
router.post('/create-admin', createAdmin);
router.put('/change-password', changePassword);
router.get('/login-history', getLoginHistory);
router.get('/college-staff', getCollegeStaff);

// Registered students for admin's college
const { getRegisteredStudents } = require('../controllers/adminController');
router.get('/registered-students', getRegisteredStudents);

module.exports = router;
