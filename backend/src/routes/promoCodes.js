const express = require('express');
const { body } = require('express-validator');
const {
  validatePromoCode,
  getPromoCodes,
  getPromoCode,
  createPromoCode,
  updatePromoCode,
  deletePromoCode,
  getAvailablePromoCodes
} = require('../controllers/promoCodeController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const promoCodeValidation = [
  body('code')
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage('Code must be between 3 and 20 characters')
    .matches(/^[A-Z0-9]+$/)
    .withMessage('Code must contain only uppercase letters and numbers'),
  body('description')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Description must be between 5 and 200 characters'),
  body('discountType')
    .isIn(['percentage', 'flat'])
    .withMessage('Discount type must be either percentage or flat'),
  body('discountValue')
    .isFloat({ min: 0 })
    .withMessage('Discount value must be a positive number'),
  body('maxDiscount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Max discount must be a positive number'),
  body('minOrderValue')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum order value must be a positive number'),
  body('expiryDate')
    .isISO8601()
    .withMessage('Valid expiry date is required'),
  body('usageLimit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Usage limit must be at least 1')
];

const updatePromoCodeValidation = [
  body('code')
    .optional()
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage('Code must be between 3 and 20 characters')
    .matches(/^[A-Z0-9]+$/)
    .withMessage('Code must contain only uppercase letters and numbers'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Description must be between 5 and 200 characters'),
  body('discountType')
    .optional()
    .isIn(['percentage', 'flat'])
    .withMessage('Discount type must be either percentage or flat'),
  body('discountValue')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Discount value must be a positive number'),
  body('maxDiscount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Max discount must be a positive number'),
  body('minOrderValue')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum order value must be a positive number'),
  body('expiryDate')
    .optional()
    .isISO8601()
    .withMessage('Valid expiry date is required'),
  body('usageLimit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Usage limit must be at least 1')
];

// Public routes (for users to validate promo codes)
router.post('/validate', protect, validatePromoCode);
router.get('/available/:courseId', protect, getAvailablePromoCodes);

// Admin routes
router.get('/', protect, authorize('admin'), getPromoCodes);
router.get('/:id', protect, authorize('admin'), getPromoCode);
router.post('/', protect, authorize('admin'), promoCodeValidation, createPromoCode);
router.put('/:id', protect, authorize('admin'), updatePromoCodeValidation, updatePromoCode);
router.delete('/:id', protect, authorize('admin'), deletePromoCode);

module.exports = router;
