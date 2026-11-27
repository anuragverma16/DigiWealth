const express = require('express');
const router = express.Router();
const Blog = require('../models/Blog');
const { cacheGet, cacheSet } = require('../utils/responseCache');

const BLOG_LIST_TTL_MS = 60 * 1000;

// @route   GET /api/public/blogs
// @desc    Get all blogs
// @access  Public
router.get('/', async (req, res) => {
  try {
    const cachedBody = cacheGet('blogs:list');
    if (cachedBody) {
      return res.status(200).json(cachedBody);
    }

    // List view doesn't need the full article body, so leave `content` out.
    const blogs = await Blog.find()
      .select('-content')
      .sort({ publishedDate: -1 })
      .lean();

    const body = {
      success: true,
      count: blogs.length,
      data: blogs
    };
    cacheSet('blogs:list', body, BLOG_LIST_TTL_MS);

    res.status(200).json(body);
  } catch (error) {
    console.error('Error fetching blogs:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching blogs'
    });
  }
});

// @route   GET /api/public/blogs/:slug
// @desc    Get single blog by slug
// @access  Public
router.get('/:slug', async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    res.status(200).json({
      success: true,
      data: blog
    });
  } catch (error) {
    console.error('Error fetching blog:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching blog'
    });
  }
});

// @route   GET /api/public/blogs/id/:id
// @desc    Get single blog by ID (for compatibility)
// @access  Public
router.get('/id/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    res.status(200).json({
      success: true,
      data: blog
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }
    console.error('Error fetching blog by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching blog'
    });
  }
});

module.exports = router;
