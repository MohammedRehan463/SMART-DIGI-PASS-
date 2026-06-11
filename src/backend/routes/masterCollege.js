const express = require('express');
const {
  getCollegeRequests,
  approveCollegeRequest,
  rejectCollegeRequest
} = require('../controllers/masterAdminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes protected and only for master-college role
router.use(protect, authorize('master-college'));

// College request management
router.get('/requests', getCollegeRequests);
router.post('/approve/:requestId', approveCollegeRequest);
router.post('/reject/:requestId', rejectCollegeRequest);

module.exports = router;
