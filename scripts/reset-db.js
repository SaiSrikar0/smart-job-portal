const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/smart-job-portal';

async function run() {
  console.log('Connecting to database...');
  await mongoose.connect(MONGO_URI);
  console.log('Database connected!');

  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();

  for (const collection of collections) {
    console.log(`Dropping collection: ${collection.name}`);
    await db.dropCollection(collection.name);
  }

  console.log('All collections dropped. Database reset completed successfully.');
  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err => {
  console.error('Reset failed:', err);
  process.exit(1);
});
