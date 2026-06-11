const express = require('express');
const router = express.Router();
const cloudinary = require('../utils/cloudinary');
const { protect, authorize } = require('../middleware/auth');
const {
  getApplications,
  getApplication,
  signApplication,
  getStatistics,
  changePassword
} = require('../controllers/principalController');

// Secure endpoint to generate signed Cloudinary URL for private file access (principal)
router.post('/file-url', protect, authorize('principal'), async (req, res) => {
  try {
    const { publicId } = req.body;
    if (!publicId) {
      return res.status(400).json({ success: false, message: 'Missing publicId' });
    }
    // Only allow access to files owned by the principal or permitted (implement ownership check as needed)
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

// All routes require authentication and principal role
router.use(protect);
router.use(authorize('principal'));

// Statistics
router.get('/statistics', getStatistics);

// Application routes
router.get('/applications', getApplications);
router.get('/application/:id', getApplication);
router.put('/application/:id/sign', signApplication);

// Change password route
router.post('/change-password', changePassword);

module.exports = router;

// All routes require authentication and principal role
router.use(protect);
router.use(authorize('principal'));

// Statistics
router.get('/statistics', getStatistics);


// Application routes
router.get('/applications', getApplications);
router.get('/application/:id', getApplication);
router.put('/application/:id/sign', signApplication);

// Change password route
router.post('/change-password', changePassword);

module.exports = router;
