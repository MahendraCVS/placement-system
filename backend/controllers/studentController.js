const Student = require('../models/Student');
const Job = require('../models/Job');

// @desc    Get student profile
// @route   GET /api/students/profile
// @access  Private (Student)
exports.getProfile = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id)
      .populate('appliedJobs.job', 'jobTitle company package')
      .populate('offers.company', 'companyName')
      .populate('offers.job', 'jobTitle');

    res.status(200).json({
      success: true,
      data: student
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
};

// @desc    Update student profile
// @route   PUT /api/students/profile
// @access  Private (Student)
exports.updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      'name', 'phone', 'alternateEmail', 'address',
      'cgpa', 'semester', 'tenthMarks', 'twelfthMarks',
      'skills', 'profilePicture'
    ];

    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedFields.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const student = await Student.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: student
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
};

// @desc    Upload resume
// @route   POST /api/students/upload-resume
// @access  Private (Student)
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a resume file'
      });
    }

    const resumeUrl = `/uploads/resumes/${req.file.filename}`;

    const student = await Student.findByIdAndUpdate(
      req.user._id,
      { resumeUrl },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully',
      data: {
        resumeUrl: student.resumeUrl
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error uploading resume',
      error: error.message
    });
  }
};

// @desc    Get eligible jobs
// @route   GET /api/students/eligible-jobs
// @access  Private (Student)
exports.getEligibleJobs = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id);

    // Get all active and approved jobs
    const allJobs = await Job.find({
      status: 'Active',
      isApproved: true,
      isVisible: true,
      applicationDeadline: { $gte: new Date() }
    }).populate('company', 'companyName logo industry');

    // Filter jobs based on eligibility
    const eligibleJobs = [];
    const ineligibleJobs = [];

    for (const job of allJobs) {
      const eligibilityCheck = student.isEligibleForJob(job.eligibility);
      
      // Check if already applied
      const hasApplied = student.appliedJobs.some(
        app => app.job.toString() === job._id.toString()
      );

      const jobData = {
        ...job.toObject(),
        hasApplied,
        eligibilityStatus: eligibilityCheck
      };

      if (eligibilityCheck.eligible) {
        eligibleJobs.push(jobData);
      } else {
        ineligibleJobs.push(jobData);
      }
    }

    res.status(200).json({
      success: true,
      data: {
        eligibleJobs,
        ineligibleJobs,
        stats: {
          totalJobs: allJobs.length,
          eligible: eligibleJobs.length,
          ineligible: ineligibleJobs.length
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching eligible jobs',
      error: error.message
    });
  }
};

// @desc    Apply for a job
// @route   POST /api/students/apply/:jobId
// @access  Private (Student)
exports.applyForJob = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id);
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if job is active and deadline hasn't passed
    if (job.status !== 'Active' || job.isDeadlinePassed()) {
      return res.status(400).json({
        success: false,
        message: 'This job is no longer accepting applications'
      });
    }

    // Check eligibility
    const eligibilityCheck = student.isEligibleForJob(job.eligibility);
    if (!eligibilityCheck.eligible) {
      return res.status(403).json({
        success: false,
        message: `You are not eligible for this job. Reason: ${eligibilityCheck.reason}`
      });
    }

    // Check if already applied
    const hasApplied = student.appliedJobs.some(
      app => app.job.toString() === job._id.toString()
    );

    if (hasApplied) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job'
      });
    }

    // Check if resume is uploaded
    if (!student.resumeUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please upload your resume before applying'
      });
    }

    // Add to student's applied jobs
    student.appliedJobs.push({
      job: job._id,
      appliedAt: new Date(),
      status: 'Applied'
    });

    await student.save();

    // Add to job's applications
    job.applications.push({
      student: student._id,
      appliedAt: new Date(),
      status: 'Applied'
    });

    job.updateApplicationStats();
    await job.save();

    res.status(200).json({
      success: true,
      message: 'Application submitted successfully',
      data: {
        jobId: job._id,
        jobTitle: job.jobTitle,
        appliedAt: new Date()
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error applying for job',
      error: error.message
    });
  }
};

// @desc    Withdraw application
// @route   PUT /api/students/withdraw/:jobId
// @access  Private (Student)
exports.withdrawApplication = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id);
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Find application
    const applicationIndex = student.appliedJobs.findIndex(
      app => app.job.toString() === job._id.toString()
    );

    if (applicationIndex === -1) {
      return res.status(400).json({
        success: false,
        message: 'You have not applied for this job'
      });
    }

    // Check if can withdraw
    const application = student.appliedJobs[applicationIndex];
    if (['Offered', 'Accepted'].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot withdraw application with current status'
      });
    }

    // Update status to withdrawn
    student.appliedJobs[applicationIndex].status = 'Withdrawn';
    await student.save();

    // Update job application status
    const jobAppIndex = job.applications.findIndex(
      app => app.student.toString() === student._id.toString()
    );
    
    if (jobAppIndex !== -1) {
      job.applications[jobAppIndex].status = 'Withdrawn';
      job.updateApplicationStats();
      await job.save();
    }

    res.status(200).json({
      success: true,
      message: 'Application withdrawn successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error withdrawing application',
      error: error.message
    });
  }
};

// @desc    Get application status
// @route   GET /api/students/applications
// @access  Private (Student)
exports.getApplications = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id)
      .populate({
        path: 'appliedJobs.job',
        populate: {
          path: 'company',
          select: 'companyName logo'
        }
      });

    const applications = student.appliedJobs.map(app => ({
      job: app.job,
      appliedAt: app.appliedAt,
      status: app.status
    }));

    // Categorize applications
    const categorized = {
      applied: applications.filter(app => app.status === 'Applied'),
      shortlisted: applications.filter(app => app.status === 'Shortlisted'),
      rejected: applications.filter(app => app.status === 'Rejected'),
      offered: applications.filter(app => app.status === 'Offered'),
      withdrawn: applications.filter(app => app.status === 'Withdrawn')
    };

    res.status(200).json({
      success: true,
      data: {
        all: applications,
        categorized,
        stats: {
          total: applications.length,
          applied: categorized.applied.length,
          shortlisted: categorized.shortlisted.length,
          rejected: categorized.rejected.length,
          offered: categorized.offered.length
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching applications',
      error: error.message
    });
  }
};

// @desc    Get student dashboard stats
// @route   GET /api/students/dashboard
// @access  Private (Student)
exports.getDashboard = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id)
      .populate('appliedJobs.job')
      .populate('offers.company offers.job');

    const totalEligibleJobs = await Job.countDocuments({
      status: 'Active',
      isApproved: true,
      'eligibility.minCgpa': { $lte: student.cgpa },
      'eligibility.branchesAllowed': { $in: [student.branch, 'ALL'] }
    });

    const stats = {
      profile: {
        name: student.name,
        rollNo: student.rollNo,
        branch: student.branch,
        cgpa: student.cgpa,
        isVerified: student.isVerified,
        resumeUploaded: !!student.resumeUrl
      },
      applications: {
        total: student.appliedJobs.length,
        applied: student.appliedJobs.filter(app => app.status === 'Applied').length,
        shortlisted: student.appliedJobs.filter(app => app.status === 'Shortlisted').length,
        rejected: student.appliedJobs.filter(app => app.status === 'Rejected').length,
        offered: student.appliedJobs.filter(app => app.status === 'Offered').length
      },
      placement: {
        placed: student.placed,
        placementType: student.placementType,
        totalOffers: student.offers.length,
        pendingOffers: student.offers.filter(offer => offer.status === 'Pending').length
      },
      opportunities: {
        eligibleJobs: totalEligibleJobs,
        appliedJobs: student.appliedJobs.length,
        remainingJobs: totalEligibleJobs - student.appliedJobs.length
      }
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard',
      error: error.message
    });
  }
};
