const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  postJob,
  getPostedJobs,
  getJobApplicants,
  updateApplicationStatus,
  getDashboard
} = require('../controllers/companyController');
const { protect, authorize, checkCompanyVerified } = require('../middleware/auth');

// All routes are protected and only for companies
router.use(protect);
router.use(authorize('company'));

// Profile routes
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

// Dashboard
router.get('/dashboard', getDashboard);

// Job routes - require verification
router.post('/jobs', checkCompanyVerified, postJob);
router.get('/jobs', getPostedJobs);
router.get('/jobs/:jobId/applicants', getJobApplicants);
router.put('/jobs/:jobId/applicants/:studentId', updateApplicationStatus);

module.exports = router;
