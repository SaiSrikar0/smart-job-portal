const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/smart-job-portal';
const BACKUP_DIR = path.join(__dirname, '../backups');

async function run() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }

  console.log('Connecting to database...');
  await mongoose.connect(MONGO_URI);
  console.log('Database connected!');

  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  const backupData = {};

  for (const col of collections) {
    const data = await db.collection(col.name).find({}).toArray();
    backupData[col.name] = data;
    console.log(`Backed up collection: ${col.name} (${data.length} records)`);
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFile = path.join(BACKUP_DIR, `backup-${timestamp}.json`);
  fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2));

  console.log(`Database backup saved successfully to: ${backupFile}`);
  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err => {
  console.error('Backup failed:', err);
  process.exit(1);
});
