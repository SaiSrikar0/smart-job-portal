const CandidateProfile = require('../models/CandidateProfile');
const RecruiterProfile = require('../models/RecruiterProfile');
const User = require('../models/User');

// @desc    Update candidate profile details
// @route   PUT /api/profiles/candidate
// @access  Private (Candidate only)
exports.updateCandidateProfile = async (req, res, next) => {
  try {
    let profile = await CandidateProfile.findOne({ userId: req.user.id });

    if (!profile) {
      profile = new CandidateProfile({ userId: req.user.id });
    }

    const {
      headline,
      summary,
      skills,
      education,
      certifications,
      projects,
      experience,
      github,
      linkedin,
    } = req.body;

    if (headline !== undefined) profile.headline = headline;
    if (summary !== undefined) profile.summary = summary;
    if (skills !== undefined) profile.skills = skills;
    if (education !== undefined) profile.education = education;
    if (certifications !== undefined) profile.certifications = certifications;
    if (projects !== undefined) profile.projects = projects;
    if (experience !== undefined) profile.experience = experience;
    if (github !== undefined) profile.github = github;
    if (linkedin !== undefined) profile.linkedin = linkedin;

    // Recalculate profile completion
    profile.profileCompletion = profile.calculateCompletion();

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Candidate profile updated successfully',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update recruiter profile details
// @route   PUT /api/profiles/recruiter
// @access  Private (Recruiter only)
exports.updateRecruiterProfile = async (req, res, next) => {
  try {
    let profile = await RecruiterProfile.findOne({ userId: req.user.id });

    if (!profile) {
      profile = new RecruiterProfile({ userId: req.user.id });
    }

    const {
      companyName,
      companyWebsite,
      companyDescription,
      recruiterName,
    } = req.body;

    if (companyName !== undefined) profile.companyName = companyName;
    if (companyWebsite !== undefined) profile.companyWebsite = companyWebsite;
    if (companyDescription !== undefined) profile.companyDescription = companyDescription;
    if (recruiterName !== undefined) profile.recruiterName = recruiterName;

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Recruiter profile updated successfully',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get candidate profile by userId (for Recruiter/Admin review)
// @route   GET /api/profiles/candidate/:userId
// @access  Private (Recruiter/Admin only)
exports.getCandidateProfile = async (req, res, next) => {
  try {
    const userId = req.params.userId;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const profile = await CandidateProfile.findOne({ userId }).populate('userId', 'name email role');
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Candidate profile not found' });
    }

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    next(error);
  }
};
