const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/smart-job-portal';
const EXPORT_FILE = path.join(__dirname, '../docs/demo-assets/exported-demo-data.json');

async function run() {
  console.log('Connecting to database...');
  await mongoose.connect(MONGO_URI);
  console.log('Database connected!');

  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  const exportData = {};

  for (const col of collections) {
    const data = await db.collection(col.name).find({}).toArray();
    exportData[col.name] = data;
    console.log(`Exported collection: ${col.name}`);
  }

  // Ensure directory path exists
  const dir = path.dirname(EXPORT_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(EXPORT_FILE, JSON.stringify(exportData, null, 2));
  console.log(`Demo data exported successfully to: ${EXPORT_FILE}`);
  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err => {
  console.error('Export failed:', err);
  process.exit(1);
});
