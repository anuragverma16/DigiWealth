const mongoose = require('mongoose');

const promoCodeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Promo code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [3, 'Promo code must be at least 3 characters'],
      maxlength: [20, 'Promo code cannot exceed 20 characters']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [200, 'Description cannot exceed 200 characters']
    },
    discountType: {
      type: String,
      enum: ['percentage', 'flat'],
      required: [true, 'Discount type is required']
    },
    discountValue: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: [0, 'Discount value cannot be negative']
    },
    maxDiscount: {
      type: Number,
      default: null, // Only applicable for percentage discounts
      min: [0, 'Max discount cannot be negative']
    },
    minOrderValue: {
      type: Number,
      default: 0,
      min: [0, 'Minimum order value cannot be negative']
    },
    expiryDate: {
      type: Date,
      required: [true, 'Expiry date is required']
    },
    isActive: {
      type: Boolean,
      default: true
    },
    usageLimit: {
      type: Number,
      default: null, // null means unlimited usage
      min: [1, 'Usage limit must be at least 1']
    },
    usedCount: {
      type: Number,
      default: 0,
      min: [0, 'Used count cannot be negative']
    },
    applicableCourses: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    }], // If empty, applies to all courses
    applicableCategories: [{
      type: String,
      enum: ['trading', 'analysis', 'finance']
    }], // If empty, applies to all categories
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    usageHistory: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order'
      },
      discountApplied: Number,
      usedAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for checking if promo code is expired
promoCodeSchema.virtual('isExpired').get(function() {
  return new Date() > this.expiryDate;
});

// Virtual for checking if promo code is available
promoCodeSchema.virtual('isAvailable').get(function() {
  if (!this.isActive) return false;
  if (this.isExpired) return false;
  if (this.usageLimit && this.usedCount >= this.usageLimit) return false;
  return true;
});

// Instance method to validate promo code for a specific course and user
promoCodeSchema.methods.validateForCourse = function(courseId, userId, orderValue) {
  // Check if active
  if (!this.isActive) {
    return { valid: false, message: 'Promo code is inactive' };
  }

  // Check expiry
  if (this.isExpired) {
    return { valid: false, message: 'Promo code has expired' };
  }

  // Check usage limit
  if (this.usageLimit && this.usedCount >= this.usageLimit) {
    return { valid: false, message: 'Promo code usage limit exceeded' };
  }

  // Check minimum order value
  if (orderValue < this.minOrderValue) {
    return { valid: false, message: `Minimum order value of ₹${this.minOrderValue} required` };
  }

  // Check if applicable to specific courses
  if (this.applicableCourses.length > 0) {
    const isApplicable = this.applicableCourses.some(course => course.toString() === courseId.toString());
    if (!isApplicable) {
      return { valid: false, message: 'Promo code not applicable to this course' };
    }
  }

  // Check if user has already used this promo code
  const userUsage = this.usageHistory.find(usage => usage.user.toString() === userId.toString());
  if (userUsage) {
    return { valid: false, message: 'You have already used this promo code' };
  }

  return { valid: true };
};

// Instance method to calculate discount
promoCodeSchema.methods.calculateDiscount = function(orderValue) {
  let discount = 0;

  if (this.discountType === 'percentage') {
    discount = (orderValue * this.discountValue) / 100;
    if (this.maxDiscount && discount > this.maxDiscount) {
      discount = this.maxDiscount;
    }
  } else if (this.discountType === 'flat') {
    discount = this.discountValue;
  }

  // Ensure discount doesn't exceed order value
  return Math.min(discount, orderValue);
};

// Static method to find valid promo codes for a course
promoCodeSchema.statics.findValidForCourse = function(courseId, category, orderValue = 0) {
  const now = new Date();
  return this.find({
    isActive: true,
    expiryDate: { $gt: now },
    $or: [
      { usageLimit: null },
      { $expr: { $lt: ['$usedCount', '$usageLimit'] } }
    ],
    $and: [
      {
        $or: [
          { applicableCourses: { $size: 0 } }, // Applies to all courses
          { applicableCourses: courseId }
        ]
      },
      {
        $or: [
          { applicableCategories: { $size: 0 } }, // Applies to all categories
          { applicableCategories: category }
        ]
      }
    ],
    $expr: { $lte: ['$minOrderValue', orderValue] }
  });
};

// Index for better performance
promoCodeSchema.index({ code: 1 });
promoCodeSchema.index({ expiryDate: 1 });
promoCodeSchema.index({ isActive: 1 });
promoCodeSchema.index({ applicableCourses: 1 });
promoCodeSchema.index({ applicableCategories: 1 });

module.exports = mongoose.model('PromoCode', promoCodeSchema);
