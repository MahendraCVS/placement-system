const Student = require('../models/Student');
const Company = require('../models/Company');
const Admin = require('../models/Admin');
const { generateToken } = require('../utils/jwtUtils');

// @desc    Register Student
// @route   POST /api/auth/register/student
// @access  Public
exports.registerStudent = async (req, res) => {
  try {
    const { name, email, password, rollNo, branch, cgpa, phone } = req.body;

    // Check if student already exists
    const existingStudent = await Student.findOne({ $or: [{ email }, { rollNo }] });
    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: 'Student with this email or roll number already exists'
      });
    }

    // Create student
    const student = await Student.create({
      name,
      email,
      password,
      rollNo,
      branch,
      cgpa,
      phone
    });

    // Generate token
    const token = generateToken(student._id, 'student');

    res.status(201).json({
      success: true,
      message: 'Student registered successfully. Please wait for admin verification.',
      data: {
        student: {
          id: student._id,
          name: student.name,
          email: student.email,
          rollNo: student.rollNo,
          branch: student.branch,
          isVerified: student.isVerified
        },
        token
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error in student registration',
      error: error.message
    });
  }
};

// @desc    Register Company
// @route   POST /api/auth/register/company
// @access  Public
exports.registerCompany = async (req, res) => {
  try {
    const { companyName, email, password, industry, contactPerson } = req.body;

    // Check if company already exists
    const existingCompany = await Company.findOne({ $or: [{ email }, { companyName }] });
    if (existingCompany) {
      return res.status(400).json({
        success: false,
        message: 'Company with this email or name already exists'
      });
    }

    // Create company
    const company = await Company.create({
      companyName,
      email,
      password,
      industry,
      contactPerson
    });

    // Generate token
    const token = generateToken(company._id, 'company');

    res.status(201).json({
      success: true,
      message: 'Company registered successfully. Please wait for admin verification.',
      data: {
        company: {
          id: company._id,
          companyName: company.companyName,
          email: company.email,
          industry: company.industry,
          isVerified: company.isVerified
        },
        token
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error in company registration',
      error: error.message
    });
  }
};

// @desc    Login User (Student/Company/Admin)
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email, password, and role'
      });
    }

    let user;
    let Model;

    // Select appropriate model based on role
    switch (role) {
      case 'student':
        Model = Student;
        break;
      case 'company':
        Model = Company;
        break;
      case 'admin':
        Model = Admin;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid role specified'
        });
    }

    // Find user and include password
    user = await Model.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if account is frozen
    if (user.isFrozen) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been frozen. Please contact admin.',
        reason: user.frozenReason
      });
    }

    // Update last login for admin
    if (role === 'admin') {
      user.lastLogin = new Date();
      await user.save();
    }

    // Generate token
    const token = generateToken(user._id, user.role || role);

    // Remove password from output
    user.password = undefined;

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user,
        token
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error in login',
      error: error.message
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: req.user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user data',
      error: error.message
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  try {
    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error in logout',
      error: error.message
    });
  }
};

// @desc    Change Password
// @route   PUT /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password'
      });
    }

    // Get user with password
    let user;
    switch (req.userRole) {
      case 'student':
        user = await Student.findById(req.user._id).select('+password');
        break;
      case 'company':
        user = await Company.findById(req.user._id).select('+password');
        break;
      case 'admin':
        user = await Admin.findById(req.user._id).select('+password');
        break;
    }

    // Check current password
    const isPasswordMatch = await user.comparePassword(currentPassword);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: error.message
    });
  }
};
