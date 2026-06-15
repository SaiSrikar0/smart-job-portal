const Application = require('../models/Application');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');
const Notification = require('../models/Notification');
const User = require('../models/User');

// Helper to calculate fallback match score if FastAPI is offline
const calculateFallbackScore = (candidateSkills, jobSkills) => {
  if (!jobSkills || jobSkills.length === 0) return 100;
  if (!candidateSkills || candidateSkills.length === 0) return 0;
  
  const cSkillsLower = candidateSkills.map(s => s.toLowerCase());
  const jSkillsLower = jobSkills.map(s => s.toLowerCase());
  
  let matches = 0;
  jSkillsLower.forEach(skill => {
    if (cSkillsLower.some(cs => cs.includes(skill) || skill.includes(cs))) {
      matches++;
    }
  });
  
  return Math.round((matches / jobSkills.length) * 100);
};

// @desc    Apply to a job listing
// @route   POST /api/applications
// @access  Private (Candidate only)
exports.applyJob = async (req, res, next) => {
  try {
    const { jobId } = req.body;
    const candidateId = req.user.id;

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Check if candidate already applied
    const alreadyApplied = await Application.findOne({ candidateId, jobId });
    if (alreadyApplied) {
      return res.status(400).json({ success: false, message: 'You have already applied to this job' });
    }

    // Fetch candidate profile to compute score
    const profile = await CandidateProfile.findOne({ userId: candidateId });
    if (!profile) {
      return res.status(400).json({ success: false, message: 'Please complete your profile first' });
    }

    // Attempt to connect to FastAPI AI Microservice for ATS match
    let matchScore = 0;
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    
    try {
      // Build candidate profile text representation
      const candidateSummary = [
        profile.headline || '',
        profile.summary || '',
        profile.skills.join(', '),
        profile.experience.map(exp => `${exp.role} at ${exp.company}: ${exp.description}`).join(' ')
      ].join(' ');

      const response = await fetch(`${aiServiceUrl}/ats-score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume_text: candidateSummary,
          job_skills: job.skillsRequired,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        matchScore = data.score;
      } else {
        matchScore = calculateFallbackScore(profile.skills, job.skillsRequired);
      }
    } catch (aiErr) {
      console.warn(`FastAPI AI service is offline. Using fallback score generator: ${aiErr.message}`);
      matchScore = calculateFallbackScore(profile.skills, job.skillsRequired);
    }

    // Create the application
    const application = await Application.create({
      candidateId,
      jobId,
      matchScore,
    });

    // Create Notification for recruiter
    await Notification.create({
      recipientId: job.recruiterId,
      title: 'New Job Application',
      message: `${req.user.name} has applied for your job posting: "${job.title}" with an ATS match score of ${matchScore}%`,
    });

    // Create Notification for candidate
    await Notification.create({
      recipientId: candidateId,
      title: 'Application Submitted',
      message: `You successfully applied for "${job.title}" at "${job.company}". Your ATS Match Score is ${matchScore}%.`,
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications of the logged-in candidate
// @route   GET /api/applications/candidate
// @access  Private (Candidate only)
exports.getCandidateApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ candidateId: req.user.id })
      .populate('jobId')
      .sort({ appliedAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications for a job posting (ordered by score)
// @route   GET /api/jobs/:jobId/applications
// @access  Private (Recruiter only)
exports.getJobApplications = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Check ownership
    if (job.recruiterId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view these applications' });
    }

    const applications = await Application.find({ jobId: req.params.jobId })
      .populate('candidateId', 'name email')
      .sort({ matchScore: -1 }); // Rank by match score descending

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status (Shortlist, Reject, Schedule Interview)
// @route   PUT /api/applications/:id/status
// @access  Private (Recruiter only)
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['screening', 'interview', 'selected', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status update' });
    }

    const application = await Application.findById(req.params.id).populate('jobId');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Verify ownership
    const job = application.jobId;
    if (job.recruiterId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this application' });
    }

    application.status = status;
    await application.save();

    // Notify candidate
    let title = 'Application Status Update';
    let message = `Your application for "${job.title}" at "${job.company}" status changed to: ${status.toUpperCase()}.`;
    
    if (status === 'interview') {
      title = 'Interview Scheduled!';
      message = `Congratulations! You have been selected for an interview for the position of "${job.title}" at "${job.company}". The recruiter will contact you with details soon.`;
    } else if (status === 'selected') {
      title = 'Congratulations! Job Offer';
      message = `We are pleased to inform you that you have been selected for the position of "${job.title}" at "${job.company}". Check your email for next steps.`;
    }

    await Notification.create({
      recipientId: application.candidateId,
      title,
      message,
    });

    // Send email notification (mock/console or nodemailer)
    // We can fetch user email
    const candidateUser = await User.findById(application.candidateId);
    if (candidateUser) {
      const nodemailer = require('nodemailer');
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.ethereal.email',
        port: process.env.SMTP_PORT || 587,
        auth: {
          user: process.env.SMTP_USER || null,
          pass: process.env.SMTP_PASS || null,
        },
      });

      const mailOptions = {
        from: `"Smart Job Portal" <${process.env.FROM_EMAIL || 'noreply@smartjobportal.com'}>`,
        to: candidateUser.email,
        subject: title,
        text: message,
      };

      if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        await transporter.sendMail(mailOptions);
      } else {
        console.log(`--- APPLICATION STATUS EMAIL (MOCK) ---`);
        console.log(`To: ${candidateUser.email}`);
        console.log(`Subject: ${title}`);
        console.log(`Message: ${message}`);
        console.log('----------------------------------------');
      }
    }

    res.status(200).json({
      success: true,
      message: 'Application status updated and notification sent',
      application,
    });
  } catch (error) {
    next(error);
  }
};
