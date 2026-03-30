const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema({
  // Personal Information
  name: {
    type: String,
    required: [true, 'Please provide your name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  
  // Role & Permissions
  role: {
    type: String,
    default: 'admin',
    enum: ['admin', 'super_admin', 'placement_officer']
  },
  
  permissions: {
    canVerifyStudents: {
      type: Boolean,
      default: true
    },
    canVerifyCompanies: {
      type: Boolean,
      default: true
    },
    canManageJobs: {
      type: Boolean,
      default: true
    },
    canFreezeAccounts: {
      type: Boolean,
      default: true
    },
    canGenerateReports: {
      type: Boolean,
      default: true
    },
    canManageAdmins: {
      type: Boolean,
      default: false
    }
  },
  
  // Contact
  phone: {
    type: String,
    match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
  },
  
  // Profile
  designation: {
    type: String,
    trim: true
  },
  department: {
    type: String,
    trim: true
  },
  
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Activity Log
  lastLogin: Date,
  activityLog: [{
    action: String,
    targetType: String, // Student, Company, Job
    targetId: mongoose.Schema.Types.ObjectId,
    timestamp: {
      type: Date,
      default: Date.now
    },
    description: String
  }]
}, {
  timestamps: true
});

// Hash password before saving
adminSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
adminSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Log activity
adminSchema.methods.logActivity = function(action, targetType, targetId, description) {
  this.activityLog.push({
    action,
    targetType,
    targetId,
    description,
    timestamp: new Date()
  });
  
  // Keep only last 100 activities
  if (this.activityLog.length > 100) {
    this.activityLog = this.activityLog.slice(-100);
  }
};

module.exports = mongoose.model('Admin', adminSchema);
