const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
  },
  company: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
  },
  salaryRange: {
    type: String,
    trim: true,
  },
  experienceRequired: {
    type: Number, // In years
    required: [true, 'Experience required is required'],
    default: 0,
  },
  skillsRequired: {
    type: [String],
    required: [true, 'Skills required are required'],
    default: [],
  },
  description: {
    type: String,
    required: [true, 'Job description is required'],
  },
  recruiterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['open', 'closed'],
    default: 'open',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('Job', JobSchema);
