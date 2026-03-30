const Company = require('../models/Company');
const Job = require('../models/Job');
const Student = require('../models/Student');

// @desc    Get company profile
// @route   GET /api/companies/profile
// @access  Private (Company)
exports.getProfile = async (req, res) => {
  try {
    const company = await Company.findById(req.user._id)
      .populate('jobsPosted');

    res.status(200).json({
      success: true,
      data: company
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
};

// @desc    Update company profile
// @route   PUT /api/companies/profile
// @access  Private (Company)
exports.updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      'website', 'description', 'logo', 'contactPerson', 'address'
    ];

    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedFields.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const company = await Company.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: company
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
};

// @desc    Post a new job
// @route   POST /api/companies/jobs
// @access  Private (Company - Verified)
exports.postJob = async (req, res) => {
  try {
    const jobData = {
      ...req.body,
      company: req.user._id
    };

    const job = await Job.create(jobData);

    // Add to company's posted jobs
    await Company.findByIdAndUpdate(
      req.user._id,
      { $push: { jobsPosted: job._id } }
    );

    res.status(201).json({
      success: true,
      message: 'Job posted successfully. Waiting for admin approval.',
      data: job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error posting job',
      error: error.message
    });
  }
};

// @desc    Get all jobs posted by company
// @route   GET /api/companies/jobs
// @access  Private (Company)
exports.getPostedJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ company: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching jobs',
      error: error.message
    });
  }
};

// @desc    Get applicants for a job
// @route   GET /api/companies/jobs/:jobId/applicants
// @access  Private (Company)
exports.getJobApplicants = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.jobId,
      company: req.user._id
    }).populate({
      path: 'applications.student',
      select: 'name email rollNo branch cgpa skills resumeUrl phone'
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Categorize applicants
    const categorized = {
      all: job.applications,
      applied: job.applications.filter(app => app.status === 'Applied'),
      shortlisted: job.applications.filter(app => app.status === 'Shortlisted'),
      rejected: job.applications.filter(app => app.status === 'Rejected'),
      offered: job.applications.filter(app => app.status === 'Offered')
    };

    res.status(200).json({
      success: true,
      data: {
        job: {
          id: job._id,
          title: job.jobTitle,
          totalApplications: job.totalApplications
        },
        applicants: categorized
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching applicants',
      error: error.message
    });
  }
};

// @desc    Update application status (Shortlist/Reject/Offer)
// @route   PUT /api/companies/jobs/:jobId/applicants/:studentId
// @access  Private (Company)
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const { jobId, studentId } = req.params;

    const job = await Job.findOne({
      _id: jobId,
      company: req.user._id
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Find application
    const appIndex = job.applications.findIndex(
      app => app.student.toString() === studentId
    );

    if (appIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Update status
    job.applications[appIndex].status = status;
    if (remarks) job.applications[appIndex].remarks = remarks;

    job.updateApplicationStats();
    await job.save();

    // Update student's application status
    const student = await Student.findById(studentId);
    const studentAppIndex = student.appliedJobs.findIndex(
      app => app.job.toString() === jobId
    );

    if (studentAppIndex !== -1) {
      student.appliedJobs[studentAppIndex].status = status;
      
      // If offered, add to offers
      if (status === 'Offered') {
        student.offers.push({
          company: req.user._id,
          job: jobId,
          package: job.package.max,
          offeredAt: new Date(),
          status: 'Pending'
        });
      }
      
      await student.save();
    }

    res.status(200).json({
      success: true,
      message: `Application ${status.toLowerCase()} successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating application status',
      error: error.message
    });
  }
};

// @desc    Get company dashboard
// @route   GET /api/companies/dashboard
// @access  Private (Company)
exports.getDashboard = async (req, res) => {
  try {
    const company = await Company.findById(req.user._id);
    const jobs = await Job.find({ company: req.user._id });

    const stats = {
      profile: {
        companyName: company.companyName,
        industry: company.industry,
        isVerified: company.isVerified,
        totalHires: company.totalHires
      },
      jobs: {
        total: jobs.length,
        active: jobs.filter(j => j.status === 'Active').length,
        closed: jobs.filter(j => j.status === 'Closed').length,
        draft: jobs.filter(j => j.status === 'Draft').length
      },
      applications: {
        total: jobs.reduce((sum, job) => sum + job.totalApplications, 0),
        shortlisted: jobs.reduce((sum, job) => sum + job.totalShortlisted, 0),
        selected: jobs.reduce((sum, job) => sum + job.totalSelected, 0)
      }
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard',
      error: error.message
    });
  }
};
