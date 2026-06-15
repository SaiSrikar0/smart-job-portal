const express = require('express');
const router = express.Router();
const { applyJob, getCandidateApplications, updateApplicationStatus } = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .post(protect, authorize('candidate'), applyJob);

router.get('/candidate', protect, authorize('candidate'), getCandidateApplications);
router.put('/:id/status', protect, authorize('recruiter', 'admin'), updateApplicationStatus);

module.exports = router;
