const express = require('express');
const {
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
} = require('../controllers/courseController');

const { protect, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', optionalAuth, getCourses);
router.get('/featured', getFeaturedCourses);
router.get('/categories', getCategories);
router.get('/purchased', protect, getPurchasedCourses);
router.get('/:id', optionalAuth, getCourse);
router.get('/slug/:slug', optionalAuth, getCourseBySlug);

// Protected routes
router.post('/:id/reviews', protect, addCourseReview);

// Admin routes
router.post('/', protect, authorize('admin'), createCourse);
router.put('/:id', protect, authorize('admin'), updateCourse);
router.delete('/:id', protect, authorize('admin'), deleteCourse);

module.exports = router;
