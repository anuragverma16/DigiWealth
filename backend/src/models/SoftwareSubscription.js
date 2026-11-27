const mongoose = require('mongoose');

const softwareSubscriptionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        planType: {
            type: String,
            enum: ['1 Month', '3 Months', '6 Months', '1 Year', 'Lifetime'],
            required: true,
        },
        amountPaid: {
            type: Number,
            required: true,
        },
        purchaseDate: {
            type: Date,
            default: Date.now,
        },
        expiryDate: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: ['Pending Activation', 'Pending Verification', 'Active', 'Expired'],
            default: 'Pending Activation',
        },
        tradingViewId: {
            type: String,
            trim: true,
            default: null,
        },
        activationDetails: {
            fullName: String,
            email: String,
            mobileNumber: String,
            tradingViewId: String,
            submittedAt: Date,
        },
        orderId: {
            type: String,
            description: 'Razorpay or Internal Order ID'
        }
    },
    {
        timestamps: true,
    }
);

// Index for quick lookup by user and status
softwareSubscriptionSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('SoftwareSubscription', softwareSubscriptionSchema);
