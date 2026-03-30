const express = require('express');
const router = express.Router();
const {
  verifyStudent,
  verifyCompany,
  approveJob,
  freezeStudent,
  getAllStudents,
  getAllCompanies,
  getAllJobs,
  getStatistics,
  getDashboard
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All routes are protected and only for admins
router.use(protect);
router.use(authorize('admin', 'super_admin', 'placement_officer'));

// Dashboard
router.get('/dashboard', getDashboard);

// Student management
router.get('/students', getAllStudents);
router.put('/students/:studentId/verify', verifyStudent);
router.put('/students/:studentId/freeze', freezeStudent);

// Company management
router.get('/companies', getAllCompanies);
router.put('/companies/:companyId/verify', verifyCompany);

// Job management
router.get('/jobs', getAllJobs);
router.put('/jobs/:jobId/approve', approveJob);

// Statistics
router.get('/statistics', getStatistics);

module.exports = router;
