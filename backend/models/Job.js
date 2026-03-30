const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  // Job Basic Info
  jobTitle: {
    type: String,
    required: [true, 'Please provide job title'],
    trim: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  jobType: {
    type: String,
    enum: ['Full-time', 'Internship', 'Part-time', 'Contract'],
    default: 'Full-time'
  },
  jobCategory: {
    type: String,
    enum: ['Dream', 'Super Dream', 'Regular'],
    required: true
  },
  
  // Job Description
  description: {
    type: String,
    required: [true, 'Please provide job description'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  responsibilities: [{
    type: String
  }],
  requirements: [{
    type: String
  }],
  
  // Location
  location: {
    city: String,
    state: String,
    country: String,
    isRemote: {
      type: Boolean,
      default: false
    }
  },
  
  // Package Details
  package: {
    min: {
      type: Number,
      required: [true, 'Please provide minimum package']
    },
    max: {
      type: Number,
      required: [true, 'Please provide maximum package']
    },
    currency: {
      type: String,
      default: 'INR'
    }
  },
  
  // Eligibility Criteria
  eligibility: {
    minCgpa: {
      type: Number,
      min: 0,
      max: 10,
      default: 0
    },
    branchesAllowed: [{
      type: String,
      enum: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AI&ML', 'DS', 'CYBER', 'ALL']
    }],
    minTenthMarks: {
      type: Number,
      min: 0,
      max: 100
    },
    minTwelfthMarks: {
      type: Number,
      min: 0,
      max: 100
    },
    allowBacklogs: {
      type: Boolean,
      default: false
    },
    maxBacklogs: {
      type: Number,
      default: 0
    },
    graduationYear: [{
      type: Number
    }]
  },
  
  // Required Skills
  requiredSkills: [{
    type: String,
    trim: true
  }],
  preferredSkills: [{
    type: String,
    trim: true
  }],
  
  // Application Details
  applications: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Rejected', 'Offered', 'Accepted', 'Withdrawn'],
      default: 'Applied'
    },
    remarks: String
  }],
  
  // Selection Process
  selectionProcess: [{
    round: String,
    description: String,
    date: Date
  }],
  
  // Deadlines
  applicationDeadline: {
    type: Date,
    required: [true, 'Please provide application deadline']
  },
  interviewDate: Date,
  joiningDate: Date,
  
  // Status
  status: {
    type: String,
    enum: ['Draft', 'Active', 'Closed', 'Cancelled'],
    default: 'Active'
  },
  isVisible: {
    type: Boolean,
    default: true
  },
  
  // Approval
  isApproved: {
    type: Boolean,
    default: false
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  },
  approvedAt: Date,
  
  // Statistics
  totalApplications: {
    type: Number,
    default: 0
  },
  totalShortlisted: {
    type: Number,
    default: 0
  },
  totalSelected: {
    type: Number,
    default: 0
  },
  
  // Additional Info
  perks: [{
    type: String
  }],
  bond: {
    hasBond: {
      type: Boolean,
      default: false
    },
    duration: Number,
    penalty: Number
  }
}, {
  timestamps: true
});

// Index for faster queries
jobSchema.index({ company: 1, status: 1 });
jobSchema.index({ 'eligibility.minCgpa': 1 });
jobSchema.index({ jobCategory: 1 });
jobSchema.index({ applicationDeadline: 1 });

// Update total applications when application is added
jobSchema.methods.updateApplicationStats = function() {
  this.totalApplications = this.applications.length;
  this.totalShortlisted = this.applications.filter(app => app.status === 'Shortlisted').length;
  this.totalSelected = this.applications.filter(app => app.status === 'Offered' || app.status === 'Accepted').length;
};

// Check if deadline has passed
jobSchema.methods.isDeadlinePassed = function() {
  return new Date() > this.applicationDeadline;
};

// Get eligible students count would be a separate query

module.exports = mongoose.model('Job', jobSchema);
