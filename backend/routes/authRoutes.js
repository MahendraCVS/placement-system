const express = require('express');
const router = express.Router();
const {
  registerStudent,
  registerCompany,
  login,
  getMe,
  logout,
  changePassword
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Public routes
router.post('/register/student', registerStudent);
router.post('/register/company', registerCompany);
router.post('/login', login);

// Protected routes
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
router.put('/change-password', protect, changePassword);

module.exports = router;
