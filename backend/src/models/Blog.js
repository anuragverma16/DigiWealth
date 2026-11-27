const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
  },
  content: {
    type: String,
    required: [true, 'Please add content'],
  },
  image: {
    type: String,
    required: [true, 'Please add a featured image'],
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    default: 'Uncategorized',
  },
  author: {
    type: String,
    required: [true, 'Please add an author'],
  },
  metaTitle: {
    type: String,
    trim: true,
  },
  metaDescription: {
    type: String,
    trim: true,
  },
  readTime: {
    type: String,
  },
  publishedDate: {
    type: Date,
    default: Date.now,
  },
  tags: [{
    type: String
  }]
}, {
  timestamps: true
});

// Generate reading time before saving
blogSchema.pre('save', function () {
  if (this.isModified('content') && this.content) {
    const wordsPerMinute = 200;
    const noOfWords = this.content.split(/\s/g).length;
    const minutes = Math.ceil(noOfWords / wordsPerMinute);
    this.readTime = `${minutes} min read`;
  }
});

module.exports = mongoose.model('Blog', blogSchema);