const PromoCode = require('../models/PromoCode');
const Course = require('../models/Course');

// @desc    Validate promo code
// @route   POST /api/promocodes/validate
// @access  Private
const validatePromoCode = async (req, res) => {
  try {
    const { code, courseId, orderValue } = req.body;

    if (!code || !courseId || !orderValue) {
      return res.status(400).json({
        success: false,
        message: 'Promo code, course ID, and order value are required'
      });
    }

    // Find the promo code
    const promoCode = await PromoCode.findOne({
      code: code.toUpperCase(),
      isActive: true
    });

    if (!promoCode) {
      return res.status(404).json({
        success: false,
        message: 'Promo code not found or inactive'
      });
    }

    // Get course details for category
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Validate promo code for this course and user
    const validation = promoCode.validateForCourse(courseId, req.user._id, orderValue);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message
      });
    }

    // Calculate discount
    const discountAmount = promoCode.calculateDiscount(orderValue);

    res.status(200).json({
      success: true,
      data: {
        promoCode: {
          id: promoCode._id,
          code: promoCode.code,
          description: promoCode.description,
          discountType: promoCode.discountType,
          discountValue: promoCode.discountValue,
          discountAmount,
          expiryDate: promoCode.expiryDate
        }
      }
    });
  } catch (error) {
    console.error('Validate promo code error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all promo codes (Admin only)
// @route   GET /api/promocodes
// @access  Private/Admin
const getPromoCodes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const promoCodes = await PromoCode.find()
      .populate('createdBy', 'firstName lastName email')
      .populate('applicableCourses', 'title slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await PromoCode.countDocuments();

    res.status(200).json({
      success: true,
      count: promoCodes.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: promoCodes
    });
  } catch (error) {
    console.error('Get promo codes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single promo code (Admin only)
// @route   GET /api/promocodes/:id
// @access  Private/Admin
const getPromoCode = async (req, res) => {
  try {
    const promoCode = await PromoCode.findById(req.params.id)
      .populate('createdBy', 'firstName lastName email')
      .populate('applicableCourses', 'title slug');

    if (!promoCode) {
      return res.status(404).json({
        success: false,
        message: 'Promo code not found'
      });
    }

    res.status(200).json({
      success: true,
      data: promoCode
    });
  } catch (error) {
    console.error('Get promo code error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create promo code (Admin only)
// @route   POST /api/promocodes
// @access  Private/Admin
const createPromoCode = async (req, res) => {
  try {
    const promoCodeData = {
      ...req.body,
      code: req.body.code.toUpperCase(),
      createdBy: req.user._id
    };

    const promoCode = await PromoCode.create(promoCodeData);

    res.status(201).json({
      success: true,
      data: promoCode
    });
  } catch (error) {
    console.error('Create promo code error:', error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Promo code already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update promo code (Admin only)
// @route   PUT /api/promocodes/:id
// @access  Private/Admin
const updatePromoCode = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.code) {
      updateData.code = updateData.code.toUpperCase();
    }

    const promoCode = await PromoCode.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    if (!promoCode) {
      return res.status(404).json({
        success: false,
        message: 'Promo code not found'
      });
    }

    res.status(200).json({
      success: true,
      data: promoCode
    });
  } catch (error) {
    console.error('Update promo code error:', error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Promo code already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete promo code (Admin only)
// @route   DELETE /api/promocodes/:id
// @access  Private/Admin
const deletePromoCode = async (req, res) => {
  try {
    const promoCode = await PromoCode.findById(req.params.id);

    if (!promoCode) {
      return res.status(404).json({
        success: false,
        message: 'Promo code not found'
      });
    }

    await promoCode.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Promo code deleted successfully'
    });
  } catch (error) {
    console.error('Delete promo code error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get available promo codes for a course
// @route   GET /api/promocodes/available/:courseId
// @access  Private
const getAvailablePromoCodes = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { orderValue } = req.query;

    // Get course details
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const promoCodes = await PromoCode.findValidForCourse(
      courseId,
      course.category,
      parseFloat(orderValue) || 0
    ).select('code description discountType discountValue maxDiscount minOrderValue expiryDate');

    res.status(200).json({
      success: true,
      count: promoCodes.length,
      data: promoCodes
    });
  } catch (error) {
    console.error('Get available promo codes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  validatePromoCode,
  getPromoCodes,
  getPromoCode,
  createPromoCode,
  updatePromoCode,
  deletePromoCode,
  getAvailablePromoCodes
};
