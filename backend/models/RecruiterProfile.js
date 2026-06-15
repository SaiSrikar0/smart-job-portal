const mongoose = require('mongoose');

const RecruiterProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
  },
  companyWebsite: {
    type: String,
    trim: true,
  },
  companyDescription: {
    type: String,
    trim: true,
  },
  recruiterName: {
    type: String,
    trim: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('RecruiterProfile', RecruiterProfileSchema);
