const express = require('express');
const router = express.Router();
const cloudinary = require('../utils/cloudinary');
const { protect, authorize } = require('../middleware/auth');
const { upload, uploadToCloudinary, uploadMultipleToCloudinary } = require('../middleware/upload');
const {
  submitApplication,
  getMyApplication,
  updateApplication,
  initiatePayment,
  verifyPayment,
  downloadPass,
  getMyApplications
} = require('../controllers/studentController');

// Secure endpoint to generate signed Cloudinary URL for private file access
router.post('/file-url', protect, authorize('student'), async (req, res) => {
  try {
    const { publicId } = req.body;
    if (!publicId) {
      return res.status(400).json({ success: false, message: 'Missing publicId' });
    }
    // Only allow access to files owned by the user (implement ownership check as needed)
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
// All routes require authentication and student role
router.use(protect);
router.use(authorize('student'));

// Submit existing physical pass for renewal
router.post('/submit-existing-pass', upload.single('passProof'), uploadToCloudinary('passProof', 'existing_pass_proofs'), async (req, res) => {
  try {
    const passNumber = req.body.passNumber;
    const passProofUrl = req.file?.cloudinaryUrl;
    if (!passNumber || !passProofUrl) {
      return res.status(400).json({ success: false, message: 'Pass number and proof are required.' });
    }
    // Save to Application collection as a renewal request
    const Application = require('../models/Application');
    const application = await Application.create({
      applicationId: 'EXTPASS-' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase(),
      userId: req.user._id,
      passNumber,
      documents: { passProof: passProofUrl },
      status: 'renewal_requested',
      isExternalPass: true
    });
    return res.json({ success: true, application });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Application routes
router.post('/apply',
  upload.fields([
    { name: 'application', maxCount: 1 },
    { name: 'idCard', maxCount: 1 },
    { name: 'bonafide', maxCount: 1 }
  ]),
  uploadMultipleToCloudinary(['application', 'idCard', 'bonafide']),
  submitApplication
);
router.get('/application', getMyApplication);
router.put('/application', updateApplication);

// Mark pass as downloaded
router.post('/pass/mark-downloaded', async (req, res, next) => {
  try {
    const Application = require('../models/Application');
    // Find application with status 'pass_ready' or 'pass_downloaded'
    const app = await Application.findOne({ userId: req.user._id, status: { $in: ['pass_ready', 'pass_downloaded'] } });
    if (!app) {
      return res.status(404).json({ success: false, message: 'No pass found to mark as downloaded.' });
    }
    if (typeof app.downloadCount !== 'number') app.downloadCount = 0;
    if (app.downloadCount >= 2) {
      return res.status(403).json({ success: false, message: 'Download limit reached.' });
    }
    app.downloadCount += 1;
    // If this is the first download, set status to pass_downloaded
    if (app.status !== 'pass_downloaded') {
      app.status = 'pass_downloaded';
    }
    await app.save();
    res.json({ success: true, message: 'Pass marked as downloaded.', downloadCount: app.downloadCount, validUntil: app.validUntil });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.get('/applications', getMyApplications); // New route for fetching pass history

// Payment routes
router.post('/payment/initiate', initiatePayment);
router.post('/payment/create-order', initiatePayment); // Alias
router.post('/payment/verify', verifyPayment);

// Pass download
router.get('/pass/download', downloadPass);

module.exports = router;
