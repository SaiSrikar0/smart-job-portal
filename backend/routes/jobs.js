const express = require('express');
const router = express.Router();
const { createJob, getJobs, getJobById, updateJob, deleteJob, getRecruiterJobs } = require('../controllers/jobController');
const { getJobApplications } = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .post(protect, authorize('recruiter'), createJob)
  .get(getJobs);

router.get('/recruiter/myjobs', protect, authorize('recruiter'), getRecruiterJobs);

router.route('/:id')
  .get(getJobById)
  .put(protect, authorize('recruiter', 'admin'), updateJob)
  .delete(protect, authorize('recruiter', 'admin'), deleteJob);

router.get('/:jobId/applications', protect, authorize('recruiter', 'admin'), getJobApplications);

module.exports = router;
