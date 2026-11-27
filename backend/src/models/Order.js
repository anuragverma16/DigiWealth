const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      unique: true // ✅ ONLY INDEX HERE
    },
    razorpayOrderId: {
      type: String,
      sparse: true
    },
    razorpayPaymentId: {
      type: String,
      sparse: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: false // Changed from true to support software orders
    },
    orderType: {
      type: String,
      enum: ['course', 'software'],
      default: 'course'
    },
    planDetails: {
      planId: String,
      planType: String,
      durationMonths: Number
    },
    amount: {
      type: Number,
      required: true,
      min: 1
    },
    currency: {
      type: String,
      default: 'INR'
    },
    tax: {
      type: Number,
      default: 0
    },
    gst: {
      gstRate: Number,
      taxableValue: Number,
      gst: Number,
      cgst: Number,
      sgst: Number,
      igst: Number,
      placeOfSupply: String
    },
    discount: {
      type: Number,
      default: 0
    },
    promoCode: {
      code: String,
      discountType: {
        type: String,
        enum: ['percentage', 'flat']
      },
      discountValue: Number,
      discountApplied: Number
    },
    totalAmount: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded', 'cancelled'],
      default: 'pending'
    },
    paymentMethod: {
      type: String,
      default: 'razorpay'
    },
    billingDetails: {
      firstName: { type: String, required: true },
      lastName: { type: String, required: true },
      email: { type: String, required: true },
      phone: String,
      address: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
        country: String
      }
    },
    paymentDetails: {
      razorpay_signature: String,
      payment_date: Date,
      failure_reason: String
    },
    refundDetails: {
      refundId: String,
      refundAmount: Number,
      refundDate: Date,
      refundReason: String
    },
    notes: String,
    metadata: mongoose.Schema.Types.Mixed
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

/* ================== VIRTUALS ================== */

orderSchema.virtual('customerName').get(function () {
  return `${this.billingDetails.firstName} ${this.billingDetails.lastName}`;
});

orderSchema.virtual('displayAmount').get(function () {
  return `${this.currency} ${this.totalAmount}`;
});

/* ================== INDEXES ================== */

// ✅ Performance indexes (NO DUPLICATES)
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ course: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });

/* ================== MIDDLEWARE ================== */

/* ================== STATICS ================== */

orderSchema.statics.findByUser = function (userId) {
  return this.find({ user: userId }).sort({ createdAt: -1 });
};

orderSchema.statics.findByCourse = function (courseId) {
  return this.find({ course: courseId }).sort({ createdAt: -1 });
};

/* ================== METHODS ================== */

orderSchema.methods.markAsPaid = function (
  razorpayPaymentId,
  razorpaySignature
) {
  this.status = 'paid';
  this.razorpayPaymentId = razorpayPaymentId;
  this.paymentDetails.razorpay_signature = razorpaySignature;
  this.paymentDetails.payment_date = new Date();
  return this.save();
};

orderSchema.methods.markAsFailed = function (reason) {
  this.status = 'failed';
  this.paymentDetails.failure_reason = reason;
  return this.save();
};

orderSchema.methods.processRefund = function (refundAmount, reason) {
  this.status = 'refunded';
  this.refundDetails = {
    refundAmount: refundAmount || this.totalAmount,
    refundDate: new Date(),
    refundReason: reason
  };
  return this.save();
};

module.exports = mongoose.model('Order', orderSchema);
