const Course = require('../models/Course');
const User = require('../models/User');
const { cacheGet, cacheSet } = require('../utils/responseCache');

const COURSE_LIST_TTL_MS = 60 * 1000;

// @desc    Get all courses
// @route   GET /api/courses
// @access  Public
const getCourses = async (req, res) => {
  try {
    // Serve recent identical listings from memory to skip the slow database round trip
    const cacheKey = `courses:${req.originalUrl}`;
    const cachedBody = cacheGet(cacheKey);
    if (cachedBody) {
      return res.status(200).json(cachedBody);
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    // Build query
    let query = { status: 'published' };

    // Filter by category
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Filter by level
    if (req.query.level) {
      query.level = req.query.level;
    }

    // Search by title or description
    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    // Price range filter
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) {
        query.price.$gte = parseInt(req.query.minPrice);
      }
      if (req.query.maxPrice) {
        query.price.$lte = parseInt(req.query.maxPrice);
      }
    }

    // Sort options
    let sort = {};
    switch (req.query.sort) {
      case 'price_low':
        sort.price = 1;
        break;
      case 'price_high':
        sort.price = -1;
        break;
      case 'rating':
        sort['rating.average'] = -1;
        break;
      case 'newest':
        sort.createdAt = -1;
        break;
      case 'popular':
        sort.totalStudents = -1;
        break;
      default:
        sort.createdAt = -1;
    }

    // Run the page query and the count in parallel, as lean plain objects.
    // The public listing doesn't need enrolled student details, so skip that populate.
    const [courses, total] = await Promise.all([
      Course.find(query).sort(sort).skip(skip).limit(limit).lean(),
      Course.countDocuments(query),
    ]);

    const body = {
      success: true,
      count: courses.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: courses
    };
    cacheSet(cacheKey, body, COURSE_LIST_TTL_MS);

    res.status(200).json(body);
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Public
const getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('enrolledStudents', 'firstName lastName avatar')
      .populate('reviews.user', 'firstName lastName avatar');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if course is published or user is admin
    if (course.status !== 'published' && (!req.user || req.user.role !== 'admin')) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if user has purchased this course
    let hasPurchased = false;
    if (req.user) {
      hasPurchased = req.user.purchasedCourses.some(
        purchase => purchase.course.toString() === course._id.toString()
      );
    }

    const courseObj = course.toObject();
    courseObj.hasPurchased = hasPurchased;

    res.status(200).json({
      success: true,
      data: courseObj
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get course by slug
// @route   GET /api/courses/slug/:slug
// @access  Public
const getCourseBySlug = async (req, res) => {
  try {
    const course = await Course.findOne({ slug: req.params.slug })
      .populate('enrolledStudents', 'firstName lastName avatar')
      .populate('reviews.user', 'firstName lastName avatar');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if course is published or user is admin
    if (course.status !== 'published' && (!req.user || req.user.role !== 'admin')) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if user has purchased this course
    let hasPurchased = false;
    if (req.user) {
      hasPurchased = req.user.purchasedCourses.some(
        purchase => purchase.course.toString() === course._id.toString()
      );
    }

    res.status(200).json({
      success: true,
      data: {
        course,
        hasPurchased
      }
    });
  } catch (error) {
    console.error('Get course by slug error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get featured courses
// @route   GET /api/courses/featured
// @access  Public
const getFeaturedCourses = async (req, res) => {
  try {
    const courses = await Course.find({ status: 'published', isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('enrolledStudents', 'firstName lastName avatar');

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    console.error('Get featured courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get course categories
// @route   GET /api/courses/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await Course.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Add course review
// @route   POST /api/courses/:id/reviews
// @access  Private
const addCourseReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a rating between 1 and 5'
      });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if user has purchased the course
    const hasPurchased = req.user.purchasedCourses.some(
      purchase => purchase.course.toString() === course._id.toString()
    );

    if (!hasPurchased) {
      return res.status(403).json({
        success: false,
        message: 'You must purchase this course to leave a review'
      });
    }

    // Check if user already reviewed this course
    const existingReview = course.reviews.find(
      review => review.user.toString() === req.user._id.toString()
    );

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this course'
      });
    }

    // Add review
    course.reviews.push({
      user: req.user._id,
      rating,
      comment
    });

    // Recalculate average rating
    course.calculateAverageRating();

    await course.save();

    res.status(201).json({
      success: true,
      message: 'Review added successfully'
    });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get user's purchased courses
// @route   GET /api/courses/purchased
// @access  Private
const getPurchasedCourses = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('purchasedCourses.course')
      .select('purchasedCourses');

    const courses = user.purchasedCourses.map(purchase => ({
      course: purchase.course,
      purchaseDate: purchase.purchaseDate,
      orderId: purchase.orderId
    }));

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    console.error('Get purchased courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Admin routes

// @desc    Create course
// @route   POST /api/courses
// @access  Private/Admin
const createCourse = async (req, res) => {
  try {
    const course = await Course.create(req.body);

    res.status(201).json({
      success: true,
      data: course
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private/Admin
const updateCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    res.status(200).json({
      success: true,
      data: course
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private/Admin
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    await course.remove();

    res.status(200).json({
      success: true,
      message: 'Course deleted successfully'
    });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  getCourses,
  getCourse,
  getCourseBySlug,
  getFeaturedCourses,
  getCategories,
  addCourseReview,
  getPurchasedCourses,
  createCourse,
  updateCourse,
  deleteCourse
};
