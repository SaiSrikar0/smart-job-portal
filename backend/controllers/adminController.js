const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const CandidateProfile = require('../models/CandidateProfile');
const RecruiterProfile = require('../models/RecruiterProfile');

// @desc    Get Admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
exports.getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCandidates = await User.countDocuments({ role: 'candidate' });
    const totalRecruiters = await User.countDocuments({ role: 'recruiter' });
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();

    // Group users by registration date (last 6 months) for charts
    const userGrowth = await User.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 6 }
    ]);

    // Group applications by status
    const applicationStats = await Application.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Format results for frontend charts
    const growthData = userGrowth.map(item => ({
      month: item._id,
      users: item.count,
    }));

    const statusMap = {
      applied: 0,
      screening: 0,
      interview: 0,
      selected: 0,
      rejected: 0
    };
    applicationStats.forEach(item => {
      if (statusMap[item._id] !== undefined) {
        statusMap[item._id] = item.count;
      }
    });

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalCandidates,
        totalRecruiters,
        totalJobs,
        totalApplications,
        growthData: growthData.length > 0 ? growthData : [{ month: 'Current', users: totalUsers }],
        applicationFunnel: [
          { name: 'Applied', count: statusMap.applied },
          { name: 'Screening', count: statusMap.screening },
          { name: 'Interview', count: statusMap.interview },
          { name: 'Selected', count: statusMap.selected },
          { name: 'Rejected', count: statusMap.rejected }
        ]
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user and all related profiles
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent deleting self
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'Admin cannot delete their own account' });
    }

    // Delete child profiles
    if (user.role === 'candidate') {
      await CandidateProfile.findOneAndDelete({ userId: user._id });
      await Application.deleteMany({ candidateId: user._id });
    } else if (user.role === 'recruiter') {
      await RecruiterProfile.findOneAndDelete({ userId: user._id });
      // Delete recruiter's jobs
      const recruiterJobs = await Job.find({ recruiterId: user._id });
      const jobIds = recruiterJobs.map(job => job._id);
      await Application.deleteMany({ jobId: { $in: jobIds } });
      await Job.deleteMany({ recruiterId: user._id });
    }

    // Delete base User record
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'User and all related records deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
