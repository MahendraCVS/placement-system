const Admin = require('../models/Admin');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Job = require('../models/Job');

// @desc    Verify Student
// @route   PUT /api/admin/students/:studentId/verify
// @access  Private (Admin)
exports.verifyStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.studentId,
      { isVerified: true },
      { new: true }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Log activity
    const admin = await Admin.findById(req.user._id);
    admin.logActivity('VERIFY_STUDENT', 'Student', student._id, `Verified ${student.name}`);
    await admin.save();

    res.status(200).json({
      success: true,
      message: 'Student verified successfully',
      data: student
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error verifying student',
      error: error.message
    });
  }
};

// @desc    Verify Company
// @route   PUT /api/admin/companies/:companyId/verify
// @access  Private (Admin)
exports.verifyCompany = async (req, res) => {
  try {
    const company = await Company.findByIdAndUpdate(
      req.params.companyId,
      {
        isVerified: true,
        verifiedBy: req.user._id,
        verifiedAt: new Date()
      },
      { new: true }
    );

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Log activity
    const admin = await Admin.findById(req.user._id);
    admin.logActivity('VERIFY_COMPANY', 'Company', company._id, `Verified ${company.companyName}`);
    await admin.save();

    res.status(200).json({
      success: true,
      message: 'Company verified successfully',
      data: company
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error verifying company',
      error: error.message
    });
  }
};

// @desc    Approve Job
// @route   PUT /api/admin/jobs/:jobId/approve
// @access  Private (Admin)
exports.approveJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.jobId,
      {
        isApproved: true,
        approvedBy: req.user._id,
        approvedAt: new Date()
      },
      { new: true }
    ).populate('company', 'companyName');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Log activity
    const admin = await Admin.findById(req.user._id);
    admin.logActivity('APPROVE_JOB', 'Job', job._id, `Approved ${job.jobTitle}`);
    await admin.save();

    res.status(200).json({
      success: true,
      message: 'Job approved successfully',
      data: job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error approving job',
      error: error.message
    });
  }
};

// @desc    Freeze Student Account
// @route   PUT /api/admin/students/:studentId/freeze
// @access  Private (Admin)
exports.freezeStudent = async (req, res) => {
  try {
    const { reason } = req.body;

    const student = await Student.findByIdAndUpdate(
      req.params.studentId,
      {
        isFrozen: true,
        frozenReason: reason || 'Account frozen by admin'
      },
      { new: true }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Log activity
    const admin = await Admin.findById(req.user._id);
    admin.logActivity('FREEZE_STUDENT', 'Student', student._id, reason);
    await admin.save();

    res.status(200).json({
      success: true,
      message: 'Student account frozen successfully',
      data: student
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error freezing account',
      error: error.message
    });
  }
};

// @desc    Get all students
// @route   GET /api/admin/students
// @access  Private (Admin)
exports.getAllStudents = async (req, res) => {
  try {
    const { verified, branch, placed, search } = req.query;
    
    let query = {};
    
    if (verified !== undefined) query.isVerified = verified === 'true';
    if (branch) query.branch = branch;
    if (placed !== undefined) query.placed = placed === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { rollNo: { $regex: search, $options: 'i' } }
      ];
    }

    const students = await Student.find(query)
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching students',
      error: error.message
    });
  }
};

// @desc    Get all companies
// @route   GET /api/admin/companies
// @access  Private (Admin)
exports.getAllCompanies = async (req, res) => {
  try {
    const { verified, industry, search } = req.query;
    
    let query = {};
    
    if (verified !== undefined) query.isVerified = verified === 'true';
    if (industry) query.industry = industry;
    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const companies = await Company.find(query)
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: companies.length,
      data: companies
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching companies',
      error: error.message
    });
  }
};

// @desc    Get all jobs
// @route   GET /api/admin/jobs
// @access  Private (Admin)
exports.getAllJobs = async (req, res) => {
  try {
    const { approved, status, category } = req.query;
    
    let query = {};
    
    if (approved !== undefined) query.isApproved = approved === 'true';
    if (status) query.status = status;
    if (category) query.jobCategory = category;

    const jobs = await Job.find(query)
      .populate('company', 'companyName industry')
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

// @desc    Generate placement statistics
// @route   GET /api/admin/statistics
// @access  Private (Admin)
exports.getStatistics = async (req, res) => {
  try {
    // Student statistics
    const totalStudents = await Student.countDocuments();
    const verifiedStudents = await Student.countDocuments({ isVerified: true });
    const placedStudents = await Student.countDocuments({ placed: true });
    
    // Company statistics
    const totalCompanies = await Company.countDocuments();
    const verifiedCompanies = await Company.countDocuments({ isVerified: true });
    
    // Job statistics
    const totalJobs = await Job.countDocuments();
    const activeJobs = await Job.countDocuments({ status: 'Active', isApproved: true });
    const totalApplications = await Job.aggregate([
      { $group: { _id: null, total: { $sum: '$totalApplications' } } }
    ]);

    // Placement by branch
    const branchWisePlacement = await Student.aggregate([
      { $match: { placed: true } },
      { $group: {
        _id: '$branch',
        count: { $sum: 1 }
      }}
    ]);

    // Average package calculation
    const placedStudentsWithOffers = await Student.find({ placed: true })
      .populate('offers.job', 'package');
    
    let totalPackage = 0;
    let packageCount = 0;
    
    placedStudentsWithOffers.forEach(student => {
      student.offers.forEach(offer => {
        if (offer.status === 'Accepted' && offer.package) {
          totalPackage += offer.package;
          packageCount++;
        }
      });
    });

    const averagePackage = packageCount > 0 ? totalPackage / packageCount : 0;

    // Placement percentage
    const placementPercentage = totalStudents > 0 
      ? ((placedStudents / verifiedStudents) * 100).toFixed(2)
      : 0;

    const statistics = {
      students: {
        total: totalStudents,
        verified: verifiedStudents,
        placed: placedStudents,
        placementPercentage: parseFloat(placementPercentage)
      },
      companies: {
        total: totalCompanies,
        verified: verifiedCompanies
      },
      jobs: {
        total: totalJobs,
        active: activeJobs,
        totalApplications: totalApplications[0]?.total || 0
      },
      placement: {
        averagePackage: averagePackage.toFixed(2),
        branchWise: branchWisePlacement
      }
    };

    res.status(200).json({
      success: true,
      data: statistics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating statistics',
      error: error.message
    });
  }
};

// @desc    Get admin dashboard
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
exports.getDashboard = async (req, res) => {
  try {
    const pendingStudents = await Student.countDocuments({ isVerified: false });
    const pendingCompanies = await Company.countDocuments({ isVerified: false });
    const pendingJobs = await Job.countDocuments({ isApproved: false });
    
    const recentStudents = await Student.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email rollNo branch isVerified createdAt');

    const recentJobs = await Job.find({ isApproved: false })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('company', 'companyName');

    res.status(200).json({
      success: true,
      data: {
        pending: {
          students: pendingStudents,
          companies: pendingCompanies,
          jobs: pendingJobs
        },
        recent: {
          students: recentStudents,
          jobs: recentJobs
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard',
      error: error.message
    });
  }
};
