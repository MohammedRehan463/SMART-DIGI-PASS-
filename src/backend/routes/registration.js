const express = require('express');
const {
  submitCollegeRequest,
  submitDepotRequest
} = require('../controllers/registrationController');

const router = express.Router();

// Public registration routes
router.post('/college', submitCollegeRequest);
router.post('/depot', submitDepotRequest);

module.exports = router;
