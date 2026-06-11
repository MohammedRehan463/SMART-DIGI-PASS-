const express = require('express');
const router = express.Router();
const cloudinary = require('../utils/cloudinary');
const { protect, authorize } = require('../middleware/auth');
const {
  getApplications,
  getApplication,
  requestPayment,
  generateBusPass,
  getStatistics,
  getPass,
  changePassword,
  uploadPass
} = require('../controllers/depotController');
const { upload, uploadToCloudinary } = require('../middleware/upload');

// Secure endpoint to generate signed Cloudinary URL for private file access (depot)
router.post('/file-url', protect, authorize('depot'), async (req, res) => {
  try {
    const { publicId } = req.body;
    if (!publicId) {
      return res.status(400).json({ success: false, message: 'Missing publicId' });
    }
    // Only allow access to files owned by the depot or permitted (implement ownership check as needed)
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
// ...existing code...

// All routes require authentication and depot role
router.use(protect);
router.use(authorize('depot'));

// Statistics
router.get('/statistics', getStatistics);

// Application routes
router.get('/applications', getApplications);
router.get('/application/:id', getApplication);
router.put('/application/:id/request-payment', requestPayment);
router.post('/application/:id/generate-pass', generateBusPass);
// Upload pass route
router.post('/application/:id/upload-pass', upload.single('pass'), uploadToCloudinary('pass', 'passes'), uploadPass);

// Pass routes
router.get('/pass/:applicationId', getPass);

// Password management
router.put('/change-password', changePassword);

module.exports = router;
