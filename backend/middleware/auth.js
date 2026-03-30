const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Admin = require('../models/Admin');

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route. Please login.'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user based on role
      let user;
      switch (decoded.role) {
        case 'student':
          user = await Student.findById(decoded.id).select('-password');
          break;
        case 'company':
          user = await Company.findById(decoded.id).select('-password');
          break;
        case 'admin':
        case 'super_admin':
        case 'placement_officer':
          user = await Admin.findById(decoded.id).select('-password');
          break;
        default:
          return res.status(401).json({
            success: false,
            message: 'Invalid user role'
          });
      }

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        });
      }

      // Check if account is active
      if (user.isFrozen) {
        return res.status(403).json({
          success: false,
          message: 'Your account has been frozen. Please contact admin.'
        });
      }

      // Attach user to request
      req.user = user;
      req.userRole = decoded.role;
      next();

    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Token is invalid or has expired'
      });
    }

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: 'Server error in authentication'
    });
  }
};

// Authorize specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.userRole)) {
      return res.status(403).json({
        success: false,
        message: `Role ${req.userRole} is not authorized to access this route`
      });
    }
    next();
  };
};

// Check if student is verified
exports.checkStudentVerified = async (req, res, next) => {
  if (req.userRole === 'student' && !req.user.isVerified) {
    return res.status(403).json({
      success: false,
      message: 'Your account is not verified yet. Please wait for admin approval.'
    });
  }
  next();
};

// Check if company is verified
exports.checkCompanyVerified = async (req, res, next) => {
  if (req.userRole === 'company' && !req.user.isVerified) {
    return res.status(403).json({
      success: false,
      message: 'Your company is not verified yet. Please wait for admin approval.'
    });
  }
  next();
};

// Check if student is not placed (for job applications)
exports.checkNotPlaced = async (req, res, next) => {
  if (req.userRole === 'student' && req.user.placed) {
    const placementType = req.user.placementType;
    
    // If placed in Dream/Super Dream, cannot apply anywhere
    if (placementType === 'Dream' || placementType === 'Super Dream') {
      return res.status(403).json({
        success: false,
        message: `You are already placed in a ${placementType} company. You cannot apply for more jobs.`
      });
    }
  }
  next();
};
