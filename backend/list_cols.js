const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

async function listCollections() {
  console.log('Starting listCollections...');
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log('Connected to database');
    
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Collections:');
    for (const col of collections) {
      const count = await mongoose.connection.db.collection(col.name).countDocuments();
      console.log(`- ${col.name}: ${count} documents`);
    }
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

listCollections();
