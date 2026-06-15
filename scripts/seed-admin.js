const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongodb:27017/smart-job-portal';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['candidate', 'recruiter', 'admin'], default: 'candidate' }
});

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', UserSchema);

async function run() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB!');
  
  // Find or create admin
  let admin = await User.findOne({ email: 'admin_test@example.com' });
  if (admin) {
    console.log('Admin user found, resetting password and role...');
    admin.password = 'Password123!';
    admin.role = 'admin';
    await admin.save();
  } else {
    console.log('Admin user not found, creating user...');
    await User.create({
      name: 'System Admin',
      email: 'admin_test@example.com',
      password: 'Password123!',
      role: 'admin'
    });
  }
  console.log('Admin user seeded successfully!');
  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
