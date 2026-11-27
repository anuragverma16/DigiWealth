const Razorpay = require('razorpay');
const crypto = require('crypto');
const Course = require('../models/Course');
const Order = require('../models/Order');
const User = require('../models/User');
const SoftwareSubscription = require('../models/SoftwareSubscription');
const Software = require('../models/Software');
const sendEmail = require('../utils/email');
const { splitGst } = require('../utils/gst');

// Function to initialize Razorpay (called when needed)
const getRazorpayInstance = () => {
  if (!process.env.RAZORPAY_KEY || !process.env.RAZORPAY_SECRET) {
    throw new Error('Razorpay configuration missing');
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY,
    key_secret: process.env.RAZORPAY_SECRET
  });
};

// @desc    Create Razorpay order
// @route   POST /api/payments/create-order
// @access  Private
const createOrder = async (req, res) => {
  try {
    const { courseId, planType, softwareId, billingDetails, promoCode: promoCodeData, extraFields } = req.body;

    let orderType = 'course';
    let itemDetails = {};
    let amount = 0;

    // SOFTWARE PLAN ORDER
    if (planType) {
      orderType = 'software';
      let plan = null;

      // Preferred: validate plan within the specific software (supports varied, client-configured pricing).
      if (softwareId) {
        const software = await Software.findById(softwareId).select('plans status');
        if (!software || software.status !== 'published') {
          return res.status(400).json({ success: false, message: 'Invalid software selected' });
        }

        plan = software.plans.find((p) => (
          p.planId === planType ||
          p.name === planType ||
          p._id.toString() === planType
        ));
      } else {
        // Backward compatibility: if older frontend doesn't send softwareId,
        // fall back to searching across published softwares.
        const softwares = await Software.find({ status: 'published' }).select('plans');
        for (const software of softwares) {
          const matchedPlan = software.plans.find((p) => (
            p.planId === planType ||
            p.name === planType ||
            p._id.toString() === planType
          ));
          if (matchedPlan) {
            plan = matchedPlan;
            break;
          }
        }
      }

      if (!plan) {
        return res.status(400).json({ success: false, message: 'Invalid plan type' });
      }

      amount = plan.price;
      const durationInMonths = parseInt(String(plan.duration).match(/\d+/)?.[0] || '1', 10);
      itemDetails = {
        planId: plan.planId || plan._id.toString(),
        planType: plan.name,
        durationMonths: durationInMonths
      };

      // Software Plan - Check if active subscription exists? (Maybe allow renewal)
      // For now, proceed.

    } else {
      // COURSE ORDER
      if (!courseId) {
        return res.status(400).json({ success: false, message: 'Course ID or Plan Type required' });
      }

      // Validate course
      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found'
        });
      }

      // Check if user already purchased this course
      const existingPurchase = req.user.purchasedCourses.find(
        purchase => purchase.course.toString() === courseId
      );

      if (existingPurchase) {
        return res.status(400).json({
          success: false,
          message: 'You have already purchased this course'
        });
      }

      amount = course.price;
      itemDetails = { course: course._id };
    }

    // Calculate amounts
    let discount = 0;
    let promoCode = null;

    // Handle promo code if provided (Only for courses for now as per prompt instructions imply software is fixed price)
    // If we want to enable for software, we'd need to adapt promo code logic.
    if (orderType === 'course' && promoCodeData && promoCodeData.code) {
      const PromoCode = require('../models/PromoCode');

      promoCode = await PromoCode.findOne({
        code: promoCodeData.code.toUpperCase(),
        isActive: true
      });

      if (!promoCode) {
        return res.status(400).json({
          success: false,
          message: 'Invalid promo code'
        });
      }

      // Validate promo code
      const validation = promoCode.validateForCourse(courseId, req.user._id, amount);
      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: validation.message
        });
      }

      // Calculate discount
      discount = promoCode.calculateDiscount(amount);
    }

    const discountedAmount = amount - discount;

    // Course prices already include 18% GST, so the total is the discounted price.
    // Software plans keep their existing 10% tax.
    let tax;
    let totalAmount;
    let gstBreakdown = null;
    if (orderType === 'course') {
      totalAmount = discountedAmount;
      gstBreakdown = splitGst(totalAmount, billingDetails?.address?.state);
      tax = gstBreakdown.gst;
    } else {
      tax = Math.round(discountedAmount * 0.1);
      totalAmount = discountedAmount + tax;
    }

    // Create Razorpay order
    const options = {
      amount: totalAmount * 100, // Razorpay expects amount in paisa
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1
    };

    const razorpay = getRazorpayInstance();
    const razorpayOrder = await razorpay.orders.create(options);

    // Generate order ID
    const orderId = `DC-${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 9)
      .toUpperCase()}`;

    // Create order record in database
    const orderPayload = {
      orderId,
      razorpayOrderId: razorpayOrder.id,
      user: req.user._id,
      amount: amount,
      discount,
      tax,
      totalAmount,
      billingDetails,
      orderType,
      ...(gstBreakdown && { gst: gstBreakdown }),
      ...(orderType === 'course' && extraFields && { metadata: { extraFields } }),
      paymentDetails: {
        payment_date: new Date()
      },
      ...(promoCode && {
        promoCode: {
          code: promoCode.code,
          discountType: promoCode.discountType,
          discountValue: promoCode.discountValue,
          discountApplied: discount
        }
      })
    };

    if (orderType === 'course') {
      orderPayload.course = itemDetails.course;
    } else {
      orderPayload.planDetails = itemDetails;
    }

    const order = await Order.create(orderPayload);

    res.status(200).json({
      success: true,
      data: {
        orderId: order._id,
        razorpayOrderId: razorpayOrder.id,
        pricing: {
          originalAmount: amount,
          discount: discount,
          discountedAmount: discountedAmount,
          tax: tax,
          totalAmount: totalAmount,
          gst: gstBreakdown
        },
        currency: 'INR',
        course: orderType === 'course' ? { id: itemDetails.course } : null, // Legacy support
        plan: orderType === 'software' ? itemDetails : null,
        promoCode: promoCode ? {
          code: promoCode.code,
          description: promoCode.description,
          discountType: promoCode.discountType,
          discountValue: promoCode.discountValue,
          discountApplied: discount
        } : null,
        key: process.env.RAZORPAY_KEY
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Verify Razorpay payment
// @route   POST /api/payments/verify-payment
// @access  Private
const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId
    } = req.body;

    // Find the order
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Verify if order belongs to user
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this order'
      });
    }

    // Verify payment signature
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_SECRET)
      .update(sign.toString())
      .digest('hex');

    if (razorpay_signature !== expectedSign) {
      // Mark order as failed
      await order.markAsFailed('Payment verification failed');

      return res.status(400).json({
        success: false,
        message: 'Payment verification failed'
      });
    }

    // Mark order as paid
    await order.markAsPaid(razorpay_payment_id, razorpay_signature);

    // Record promo code usage if applicable
    if (order.promoCode && order.promoCode.code) {
      const PromoCode = require('../models/PromoCode');
      await PromoCode.findOneAndUpdate(
        { code: order.promoCode.code },
        {
          $inc: { usedCount: 1 },
          $push: {
            usageHistory: {
              user: req.user._id,
              order: order._id,
              discountApplied: order.discount
            }
          }
        }
      );
    }

    let emailSubject = '';
    let emailBody = '';

    if (order.orderType === 'software') {
      // Create Software Subscription
      const now = new Date();
      const expiryDate = new Date();
      expiryDate.setMonth(expiryDate.getMonth() + order.planDetails.durationMonths);

      await SoftwareSubscription.create({
        user: req.user._id,
        planType: order.planDetails.planType,
        amountPaid: order.totalAmount,
        purchaseDate: now,
        expiryDate: expiryDate,
        status: 'Pending Activation',
        orderId: order.orderId
      });

      emailSubject = `Payment Successful - TDP ${order.planDetails.planType}`;
      emailBody = `
           <p>Your payment for <strong>TDP ${order.planDetails.planType}</strong> was successful.</p>
           <p><strong>Next Step:</strong> Please complete the Access Activation Form in your dashboard to start the verification process.</p>
        `;

    } else {
      // COURSE ORDER
      // Add course to user's purchased courses
      await User.findByIdAndUpdate(req.user._id, {
        $push: {
          purchasedCourses: {
            course: order.course,
            purchaseDate: new Date(),
            orderId: order.orderId,
            amount: order.totalAmount
          }
        }
      });

      // Update course enrolled students
      await Course.findByIdAndUpdate(order.course, {
        $push: { enrolledStudents: req.user._id },
        $inc: { totalStudents: 1 }
      });

      const course = await Course.findById(order.course);
      emailSubject = `Payment Successful - ${course.title}`;
      emailBody = `
            <p>Your payment for <strong>${course.title}</strong> has been successfully processed.</p>
            <p>You now have lifetime access to the course. You can start learning immediately!</p>
        `;
    }

    // Send confirmation email
    try {
      const user = await User.findById(req.user._id);

      await sendEmail({
        email: user.email,
        subject: emailSubject,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #059669;">Payment Successful!</h2>
            <p>Dear ${user.firstName},</p>
            ${emailBody}
            <div style="background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 5px;">
              <h3>Order Details:</h3>
              <p><strong>Order ID:</strong> ${order.orderId}</p>
              <p><strong>Amount Paid:</strong> ₹${order.totalAmount}</p>
              <p><strong>Payment ID:</strong> ${razorpay_payment_id}</p>
            </div>
            ${order.gst && order.gst.gstRate ? `
            <div style="background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 5px;">
              <h3>GST Invoice Details:</h3>
              <p><strong>Taxable value:</strong> ₹${order.gst.taxableValue}</p>
              ${order.gst.igst
                ? `<p><strong>IGST (18%):</strong> ₹${order.gst.igst}</p>`
                : `<p><strong>CGST (9%):</strong> ₹${order.gst.cgst}</p><p><strong>SGST (9%):</strong> ₹${order.gst.sgst}</p>`}
              <p><strong>Total GST:</strong> ₹${order.gst.gst} (included in the amount paid)</p>
              <p><strong>Place of supply:</strong> ${order.gst.placeOfSupply}</p>
            </div>
            ` : ''}
            ${order.metadata && order.metadata.extraFields && Object.keys(order.metadata.extraFields).length ? `
            <div style="background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 5px;">
              <h3>Your Details:</h3>
              ${Object.entries(order.metadata.extraFields).map(([key, value]) => `<p><strong>${key}:</strong> ${value}</p>`).join('')}
            </div>
            ` : ''}
            <p>Best regards,<br>The Digi Wealth Team</p>
          </div>
        `
      });
    } catch (emailError) {
      console.log('Confirmation email failed:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      data: {
        orderId: order.orderId,
        paymentId: razorpay_payment_id
      }
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get user's orders
// @route   GET /api/payments/orders
// @access  Private
const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('course', 'title thumbnail price')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single order
// @route   GET /api/payments/orders/:id
// @access  Private
const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('course', 'title thumbnail price description')
      .populate('user', 'firstName lastName email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if order belongs to user or user is admin
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this order'
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Handle Razorpay webhook
// @route   POST /api/payments/webhook
// @access  Public (but should be secured)
const handleWebhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'your_webhook_secret';

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(req.body))
      .digest('hex');

    const razorpaySignature = req.headers['x-razorpay-signature'];

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Invalid webhook signature'
      });
    }

    const event = req.body.event;
    const paymentEntity = req.body.payload.payment.entity;

    console.log('Webhook received:', event);

    // Handle different webhook events
    switch (event) {
      case 'payment.captured':
        // Payment was successfully captured
        await handlePaymentCaptured(paymentEntity);
        break;

      case 'payment.failed':
        // Payment failed
        await handlePaymentFailed(paymentEntity);
        break;

      default:
        console.log('Unhandled webhook event:', event);
    }

    res.status(200).json({
      success: true,
      message: 'Webhook processed successfully'
    });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({
      success: false,
      message: 'Webhook processing failed'
    });
  }
};

// Helper functions for webhook handling
const handlePaymentCaptured = async (paymentEntity) => {
  try {
    const order = await Order.findOne({ razorpayOrderId: paymentEntity.order_id });

    if (order && order.status === 'pending') {
      await order.markAsPaid(paymentEntity.id, paymentEntity.signature || '');

      if (order.orderType === 'software') {
        // Create Software Subscription
        const now = new Date();
        const expiryDate = new Date();
        expiryDate.setMonth(expiryDate.getMonth() + order.planDetails.durationMonths);

        await SoftwareSubscription.create({
          user: order.user,
          planType: order.planDetails.planType,
          amountPaid: order.totalAmount,
          purchaseDate: now,
          expiryDate: expiryDate,
          status: 'Pending Activation',
          orderId: order.orderId
        });

      } else {
        // Course
        // Update user and course
        await User.findByIdAndUpdate(order.user, {
          $push: {
            purchasedCourses: {
              course: order.course,
              purchaseDate: new Date(),
              orderId: order.orderId,
              amount: order.totalAmount
            }
          }
        });

        await Course.findByIdAndUpdate(order.course, {
          $push: { enrolledStudents: order.user },
          $inc: { totalStudents: 1 }
        });
      }

      console.log('Payment captured and order updated:', order.orderId);
    }
  } catch (error) {
    console.error('Handle payment captured error:', error);
  }
};

const handlePaymentFailed = async (paymentEntity) => {
  try {
    const order = await Order.findOne({ razorpayOrderId: paymentEntity.order_id });

    if (order) {
      await order.markAsFailed(paymentEntity.error_description || 'Payment failed');

      console.log('Payment failed for order:', order.orderId);
    }
  } catch (error) {
    console.error('Handle payment failed error:', error);
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  getUserOrders,
  getOrder,
  handleWebhook
};
