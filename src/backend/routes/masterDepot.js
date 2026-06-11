const express = require('express');
const {
  getDepotRequests,
  approveDepotRequest,
  rejectDepotRequest
} = require('../controllers/masterAdminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes protected and only for master-depot role
router.use(protect, authorize('master-depot'));

// Depot request management
router.get('/requests', getDepotRequests);
router.post('/approve/:requestId', approveDepotRequest);
router.post('/reject/:requestId', rejectDepotRequest);

module.exports = router;
