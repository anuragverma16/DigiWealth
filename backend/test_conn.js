const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'Found' : 'Not Found');

mongoose.connect(process.env.DATABASE_URL)
  .then(() => {
    console.log('Connected successfully');
    process.exit(0);
  })
  .catch(err => {
    console.error('Connection error:', err);
    process.exit(1);
  });
