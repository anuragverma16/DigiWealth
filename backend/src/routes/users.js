const express = require('express');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Placeholder routes - these can be expanded later
router.get('/profile', protect, (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user
  });
});

// Admin routes for user management
router.get('/', protect, authorize('admin'), (req, res) => {
  // Get all users - to be implemented
  res.status(200).json({
    success: true,
    message: 'Get all users endpoint'
  });
});

module.exports = router;
