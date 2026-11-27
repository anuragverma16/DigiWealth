const express = require('express');
const { body } = require('express-validator');
const {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  toggleCoursePublish,
  getOrders,
  getSoftwareSubscriptions,
  updateSoftwareSubscription,
  getBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
  getLeads,
  deleteLead
} = require('../controllers/adminController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', getUsers);
router.put('/users/:id/status', updateUserStatus);

// Course management
router.get('/courses', getCourses);
router.post('/courses', createCourse);
router.put('/courses/:id', updateCourse);
router.delete('/courses/:id', deleteCourse);
router.put('/courses/:id/publish', toggleCoursePublish);

// Order management
router.get('/orders', getOrders);

// Software Subscription Management
router.get('/software-subscriptions', getSoftwareSubscriptions);
router.put('/software-subscriptions/:id', updateSoftwareSubscription);

// Blog Management
router.get('/blogs', getBlogs);
router.post('/blogs', createBlog);
router.put('/blogs/:id', updateBlog);
router.delete('/blogs/:id', deleteBlog);

// Lead Management
router.get('/leads', getLeads);
router.delete('/leads/:id', deleteLead);

module.exports = router;
