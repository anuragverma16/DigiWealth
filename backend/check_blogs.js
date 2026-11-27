const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();
const Blog = require('./src/models/Blog');

async function checkBlogs() {
  console.log('Starting checkBlogs...');
  try {
    console.log('Connecting to:', process.env.DATABASE_URL.split('@')[1]); // Log host only for safety
    
    const timeout = setTimeout(() => {
      console.error('Connection timed out after 10 seconds');
      process.exit(1);
    }, 10000);

    await mongoose.connect(process.env.DATABASE_URL);
    clearTimeout(timeout);
    console.log('Connected to database successfully');
    
    const count = await Blog.countDocuments();
    console.log(`Total blogs in collection: ${count}`);
    
    const blogs = await Blog.find().limit(5);
    console.log('Sample blogs:', JSON.stringify(blogs, null, 2));
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Database Operation Error:', err);
    process.exit(1);
  }
}

checkBlogs();
