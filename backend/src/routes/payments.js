const express = require('express');
const {
  createOrder,
  verifyPayment,
  getUserOrders,
  getOrder,
  handleWebhook
} = require('../controllers/paymentController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All payment routes require authentication
router.post('/create-order', protect, createOrder);
router.post('/verify-payment', protect, verifyPayment);
router.get('/orders', protect, getUserOrders);
router.get('/orders/:id', protect, getOrder);

// Webhook route (should be secured in production)
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

module.exports = router;
