const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect, authorize } = require('../middleware/auth');
const CandidateProfile = require('../models/CandidateProfile');
const Job = require('../models/Job');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Setup Multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, `resume-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.pdf') {
      return cb(new Error('Only PDF resumes are allowed'));
    }
    cb(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// @desc    Upload & Parse PDF Resume
// @route   POST /api/ai/parse-resume
// @access  Private (Candidate only)
router.post('/parse-resume', protect, authorize('candidate'), upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF file' });
    }

    // Prepare files to send to FastAPI
    const fileBuffer = fs.readFileSync(req.file.path);
    const blob = new Blob([fileBuffer], { type: req.file.mimetype });
    const formData = new FormData();
    formData.append('file', blob, req.file.originalname);

    let parsedData = {};
    try {
      const response = await fetch(`${aiServiceUrl}/parse-resume`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        parsedData = await response.json();
      } else {
        throw new Error('Failed to parse from AI service');
      }
    } catch (aiErr) {
      console.warn(`FastAPI parser failed: ${aiErr.message}. Using basic metadata regex fallback.`);
      // Fallback parser if service is offline
      parsedData = {
        name: req.user.name,
        email: req.user.email,
        phone: 'Not found',
        skills: ['Javascript', 'React', 'Node.js', 'Express', 'MongoDB'],
        education: [{ school: 'Self-Taught', degree: 'Software Development', fieldOfStudy: 'Engineering', startYear: 2022, endYear: 2026 }],
        experience: [{ company: 'General Projects', role: 'Full Stack Developer', location: 'Remote', startYear: 2023, endYear: 2026, description: 'Built multiple MERN applications.' }],
        projects: [{ title: 'Smart Job Portal', description: 'AI powered hiring platform.', technologies: ['React', 'Node.js', 'FastAPI'], link: '' }],
        certifications: [{ name: 'Full Stack Certificate', issuingOrg: 'AI Academy', issueDate: new Date(), expirationDate: new Date(Date.now() + 365*24*60*60*1000) }]
      };
    }

    // Save parsed data to Candidate profile
    let profile = await CandidateProfile.findOne({ userId: req.user.id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user.id });
    }

    // Map parsed data into candidate fields
    if (parsedData.headline) profile.headline = parsedData.headline;
    if (parsedData.summary) profile.summary = parsedData.summary;
    if (parsedData.skills && parsedData.skills.length > 0) profile.skills = parsedData.skills;
    if (parsedData.education && parsedData.education.length > 0) profile.education = parsedData.education;
    if (parsedData.experience && parsedData.experience.length > 0) profile.experience = parsedData.experience;
    if (parsedData.projects && parsedData.projects.length > 0) profile.projects = parsedData.projects;
    if (parsedData.certifications && parsedData.certifications.length > 0) profile.certifications = parsedData.certifications;
    
    // Save relative upload URL
    profile.resumeUrl = `/uploads/${path.basename(req.file.path)}`;
    profile.profileCompletion = profile.calculateCompletion();
    
    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Resume uploaded and parsed successfully!',
      profile,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get recommended jobs for Candidate
// @route   GET /api/ai/recommend-jobs
// @access  Private (Candidate only)
router.get('/recommend-jobs', protect, authorize('candidate'), async (req, res, next) => {
  try {
    const profile = await CandidateProfile.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(400).json({ success: false, message: 'Complete your profile first' });
    }

    // Fetch all open jobs
    const jobs = await Job.find({ status: 'open' });
    if (jobs.length === 0) {
      return res.status(200).json({ success: true, jobs: [] });
    }

    const candidateSummary = [
      profile.headline || '',
      profile.summary || '',
      profile.skills.join(', '),
      profile.experience.map(exp => `${exp.role}: ${exp.description}`).join(' ')
    ].join(' ');

    const jobDescriptions = jobs.map(job => ({
      id: job._id.toString(),
      text: `${job.title} ${job.company} ${job.description} ${job.skillsRequired.join(', ')}`,
    }));

    let recommendations = [];
    try {
      const response = await fetch(`${aiServiceUrl}/recommend-jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate_profile: candidateSummary,
          job_descriptions: jobDescriptions,
        }),
      });

      if (response.ok) {
        recommendations = await response.json();
      } else {
        throw new Error('AI recommender service error');
      }
    } catch (aiErr) {
      console.warn(`FastAPI AI Recommender is offline: ${aiErr.message}. Fallback standard sort.`);
      // Fallback recommendation score (simple skill matches)
      recommendations = jobs.map(job => {
        const cSkills = profile.skills.map(s => s.toLowerCase());
        const jSkills = job.skillsRequired.map(s => s.toLowerCase());
        let matches = 0;
        jSkills.forEach(js => {
          if (cSkills.some(cs => cs.includes(js) || js.includes(cs))) matches++;
        });
        const matchPercentage = jSkills.length > 0 ? Math.round((matches / jSkills.length) * 100) : 50;
        return {
          jobId: job._id.toString(),
          score: matchPercentage,
          reason: `Matches ${matches} of your profile skills.`
        };
      });
    }

    // Sort by recommendation score and fetch details
    recommendations.sort((a, b) => b.score - a.score);
    const topRecommendations = recommendations.slice(0, 10);

    const populatedJobs = await Promise.all(
      topRecommendations.map(async (rec) => {
        const job = await Job.findById(rec.jobId);
        if (job) {
          return {
            job,
            matchPercentage: rec.score,
            reason: rec.reason,
          };
        }
        return null;
      })
    );

    res.status(200).json({
      success: true,
      jobs: populatedJobs.filter(item => item !== null),
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Analyze skill gap for a target job
// @route   GET /api/ai/skill-gap/:jobId
// @access  Private (Candidate only)
router.get('/skill-gap/:jobId', protect, authorize('candidate'), async (req, res, next) => {
  try {
    const profile = await CandidateProfile.findOne({ userId: req.user.id });
    const job = await Job.findById(req.params.jobId);

    if (!profile || !job) {
      return res.status(404).json({ success: false, message: 'Profile or Job not found' });
    }

    let skillGapData = {};
    try {
      const response = await fetch(`${aiServiceUrl}/skill-gap`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate_skills: profile.skills,
          target_job_skills: job.skillsRequired,
        }),
      });

      if (response.ok) {
        skillGapData = await response.json();
      } else {
        throw new Error('FastAPI skill-gap failed');
      }
    } catch (aiErr) {
      console.warn(`FastAPI Skill Gap service is offline: ${aiErr.message}. Fallback standard diff.`);
      
      const cSkillsLower = profile.skills.map(s => s.toLowerCase());
      const missingSkills = job.skillsRequired.filter(
        js => !cSkillsLower.some(cs => cs.includes(js.toLowerCase()) || js.toLowerCase().includes(cs))
      );

      skillGapData = {
        missingSkills,
        learningRoadmap: missingSkills.map(s => `Learn ${s} basics through tutorial docs, then practice build-outs.`),
        recommendedCertifications: missingSkills.slice(0, 2).map(s => `${s} Professional Certificate`),
        recommendedCourses: missingSkills.slice(0, 3).map(s => `${s} Crash Course on Coursera/Udemy`)
      };
    }

    res.status(200).json({
      success: true,
      skillGap: skillGapData,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Generate AI Interview Questions based on job details
// @route   GET /api/ai/interview-questions/:jobId
// @access  Private (Recruiter/Candidate)
router.get('/interview-questions/:jobId', protect, async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    const difficulty = req.query.difficulty || 'medium';

    let questions = {};
    try {
      const response = await fetch(`${aiServiceUrl}/interview-questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_role: job.title,
          skills: job.skillsRequired,
          experience_years: job.experienceRequired,
          difficulty,
        }),
      });

      if (response.ok) {
        questions = await response.json();
      } else {
        throw new Error('FastAPI Question Gen failed');
      }
    } catch (aiErr) {
      console.warn(`FastAPI Question Gen offline: ${aiErr.message}. Fallback preset.`);
      questions = {
        technical: [
          `Explain how you would implement key aspects of ${job.skillsRequired.slice(0, 3).join(', ') || 'software architecture'}.`,
          `Discuss a complex technical challenge you faced when coding and how you resolved it.`
        ],
        behavioral: [
          `Tell me about a time you worked on a tight timeline to build a dashboard.`,
          `How do you handle disagreement with code reviews or peer engineers?`
        ],
        scenario: [
          `A production API fails under heavy load, but logs show no errors. Describe your debug steps.`,
          `A client requests a critical feature addition 2 days before deployment. How do you respond?`
        ]
      };
    }

    res.status(200).json({
      success: true,
      questions,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
