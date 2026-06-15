const mongoose = require('mongoose');

const EducationSchema = new mongoose.Schema({
  school: String,
  degree: String,
  fieldOfStudy: String,
  startYear: Number,
  endYear: Number,
});

const CertificationSchema = new mongoose.Schema({
  name: String,
  issuingOrg: String,
  issueDate: Date,
  expirationDate: Date,
});

const ProjectSchema = new mongoose.Schema({
  title: String,
  description: String,
  technologies: [String],
  link: String,
});

const ExperienceSchema = new mongoose.Schema({
  company: String,
  role: String,
  location: String,
  startYear: Number,
  endYear: Number,
  description: String,
  isCurrent: {
    type: Boolean,
    default: false,
  },
});

const CandidateProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  headline: {
    type: String,
    trim: true,
  },
  summary: {
    type: String,
    trim: true,
  },
  skills: {
    type: [String],
    default: [],
  },
  education: [EducationSchema],
  certifications: [CertificationSchema],
  projects: [ProjectSchema],
  experience: [ExperienceSchema],
  github: {
    type: String,
    trim: true,
  },
  linkedin: {
    type: String,
    trim: true,
  },
  resumeUrl: {
    type: String,
    trim: true,
  },
  atsScore: {
    type: Number,
    default: 0,
  },
  profileCompletion: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

// Function to calculate profile completion
CandidateProfileSchema.methods.calculateCompletion = function() {
  let score = 0;
  if (this.headline) score += 10;
  if (this.summary) score += 15;
  if (this.skills && this.skills.length > 0) score += 20;
  if (this.education && this.education.length > 0) score += 15;
  if (this.experience && this.experience.length > 0) score += 20;
  if (this.projects && this.projects.length > 0) score += 10;
  if (this.resumeUrl) score += 10;
  return score;
};

module.exports = mongoose.model('CandidateProfile', CandidateProfileSchema);
