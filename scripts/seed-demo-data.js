const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/smart-job-portal';

// Schemas
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['candidate', 'recruiter', 'admin'], default: 'candidate' }
});

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', UserSchema);

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  description: { type: String, required: true },
  skillsRequired: [{ type: String }],
  salaryRange: String,
  experienceRequired: Number,
  status: { type: String, default: 'open' },
  createdAt: { type: Date, default: Date.now }
});

const Job = mongoose.model('Job', JobSchema);

async function run() {
  console.log('Connecting to database...');
  await mongoose.connect(MONGO_URI);
  console.log('Database connected!');

  // Seed Recruiter
  let recruiter = await User.findOne({ email: 'recruiter_test@example.com' });
  if (!recruiter) {
    console.log('Seeding recruiter...');
    recruiter = await User.create({
      name: 'Recruiter Tester',
      email: 'recruiter_test@example.com',
      password: 'Password123!',
      role: 'recruiter'
    });
  }

  // Seed Candidate
  let candidate = await User.findOne({ email: 'candidate_test@example.com' });
  if (!candidate) {
    console.log('Seeding candidate...');
    candidate = await User.create({
      name: 'Candidate Tester',
      email: 'candidate_test@example.com',
      password: 'Password123!',
      role: 'candidate'
    });
  }

  // Seed Jobs
  const jobsCount = await Job.countDocuments();
  if (jobsCount === 0) {
    console.log('Seeding job listings...');
    await Job.create([
      {
        title: 'Senior React Developer',
        company: 'Linear Systems',
        location: 'Remote',
        description: 'We are looking for a Senior React Developer who has strong expertise in JavaScript, HTML, and CSS. Node.js experience is required.',
        skillsRequired: ['React', 'JavaScript', 'Node.js', 'CSS', 'HTML'],
        salaryRange: '$120k - $150k',
        experienceRequired: 5
      },
      {
        title: 'Full Stack Engineer',
        company: 'Vercel Corp',
        location: 'Remote (US)',
        description: 'Looking for a developer to help scale deployment interfaces. Knowledge of React, Node, and REST APIs is required.',
        skillsRequired: ['React', 'Node.js', 'REST API', 'JavaScript'],
        salaryRange: '$140k - $170k',
        experienceRequired: 3
      }
    ]);
  }

  console.log('Database seeding completed!');
  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
