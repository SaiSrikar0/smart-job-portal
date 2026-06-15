const express = require('express');
const router = express.Router();
const { updateCandidateProfile, updateRecruiterProfile, getCandidateProfile } = require('../controllers/profileController');
const { protect, authorize } = require('../middleware/auth');

router.put('/candidate', protect, authorize('candidate'), updateCandidateProfile);
router.put('/recruiter', protect, authorize('recruiter'), updateRecruiterProfile);
router.get('/candidate/:userId', protect, authorize('recruiter', 'admin'), getCandidateProfile);

module.exports = router;
