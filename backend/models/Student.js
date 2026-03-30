const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const studentSchema = new mongoose.Schema({
  // Personal Information
  name: {
    type: String,
    required: [true, 'Please provide your name'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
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
  rollNo: {
    type: String,
    required: [true, 'Please provide roll number'],
    unique: true,
    uppercase: true,
    trim: true
  },
  
  // Academic Information
  branch: {
    type: String,
    required: [true, 'Please select your branch'],
    enum: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AI&ML', 'DS', 'CYBER']
  },
  semester: {
    type: Number,
    min: 1,
    max: 8
  },
  cgpa: {
    type: Number,
    required: [true, 'Please provide your CGPA'],
    min: [0, 'CGPA cannot be negative'],
    max: [10, 'CGPA cannot exceed 10']
  },
  tenthMarks: {
    type: Number,
    min: 0,
    max: 100
  },
  twelfthMarks: {
    type: Number,
    min: 0,
    max: 100
  },
  
  // Skills & Profile
  skills: [{
    type: String,
    trim: true
  }],
  resumeUrl: {
    type: String,
    default: null
  },
  profilePicture: {
    type: String,
    default: null
  },
  
  // Contact Information
  phone: {
    type: String,
    match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
  },
  alternateEmail: String,
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  
  // Placement Related
  appliedJobs: [{
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job'
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Rejected', 'Offered', 'Accepted', 'Withdrawn'],
      default: 'Applied'
    }
  }],
  
  placed: {
    type: Boolean,
    default: false
  },
  placementType: {
    type: String,
    enum: ['Dream', 'Super Dream', 'Regular', null],
    default: null
  },
  offers: [{
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company'
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job'
    },
    package: Number,
    offeredAt: Date,
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending'
    }
  }],
  
  // Account Status
  isVerified: {
    type: Boolean,
    default: false
  },
  isFrozen: {
    type: Boolean,
    default: false
  },
  frozenReason: String,
  
  role: {
    type: String,
    default: 'student'
  }
}, {
  timestamps: true
});

// Hash password before saving
studentSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
studentSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Check eligibility for a job
studentSchema.methods.isEligibleForJob = function(jobCriteria) {
  const { minCgpa, branchesAllowed, minTenthMarks, minTwelfthMarks } = jobCriteria;
  
  if (this.placed && this.placementType === 'Dream') {
    return { eligible: false, reason: 'Already placed in Dream company' };
  }
  
  if (this.isFrozen) {
    return { eligible: false, reason: 'Account is frozen' };
  }
  
  if (minCgpa && this.cgpa < minCgpa) {
    return { eligible: false, reason: `CGPA requirement not met (Required: ${minCgpa})` };
  }
  
  if (branchesAllowed && branchesAllowed.length > 0 && !branchesAllowed.includes(this.branch)) {
    return { eligible: false, reason: 'Branch not eligible' };
  }
  
  if (minTenthMarks && this.tenthMarks < minTenthMarks) {
    return { eligible: false, reason: '10th marks requirement not met' };
  }
  
  if (minTwelfthMarks && this.twelfthMarks < minTwelfthMarks) {
    return { eligible: false, reason: '12th marks requirement not met' };
  }
  
  return { eligible: true };
};

module.exports = mongoose.model('Student', studentSchema);
