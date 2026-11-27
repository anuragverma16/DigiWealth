const SoftwareSubscription = require('../models/SoftwareSubscription');
const Software = require('../models/Software');
const User = require('../models/User');
const sendEmail = require('../utils/email');

// @desc    Submit Activation Details
// @route   POST /api/software/activate
// @access  Private
const submitActivation = async (req, res) => {
    try {
        const { fullName, email, mobileNumber, tradingViewId } = req.body;

        // Find subscription for user that is Pending Activation
        const subscription = await SoftwareSubscription.findOne({
            user: req.user._id,
            status: 'Pending Activation'
        }).sort({ createdAt: -1 });

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'No pending subscription found'
            });
        }

        // Update subscription
        subscription.activationDetails = {
            fullName,
            email,
            mobileNumber,
            tradingViewId,
            submittedAt: new Date()
        };
        subscription.tradingViewId = tradingViewId;
        subscription.status = 'Pending Verification'; // Or just 'Pending' as per prompt
        // The prompt says "Default status is set to Pending" after form submission

        await subscription.save();

        // Send Admin Notification
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@digicore.com'; // Fallback
        try {
            await sendEmail({
                email: adminEmail,
                subject: 'New TDP Activation Request',
                html: `
                <h2>New Activation Request</h2>
                <p><strong>User:</strong> ${req.user.firstName} ${req.user.lastName}</p>
                <p><strong>TradingView ID:</strong> ${tradingViewId}</p>
                <p><strong>Plan:</strong> ${subscription.planType}</p>
                <p><strong>Mobile:</strong> ${mobileNumber}</p>
                <p>Please review and activate manual access.</p>
            `
            });
        } catch (err) {
            console.error('Failed to send admin email', err);
        }

        res.status(200).json({
            success: true,
            message: 'Activation details submitted successfully. Verification pending.'
        });

    } catch (error) {
        console.error('Activation submission error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get Software Status
// @route   GET /api/software/status
// @access  Private
const getSoftwareStatus = async (req, res) => {
    try {
        const subscription = await SoftwareSubscription.findOne({ user: req.user._id })
            .sort({ createdAt: -1 }); // Get latest

        if (!subscription) {
            return res.status(200).json({
                success: true,
                data: null // No subscription
            });
        }

        // Check expiry
        if (subscription.status === 'Active' && new Date() > new Date(subscription.expiryDate)) {
            subscription.status = 'Expired';
            await subscription.save();
        }

        res.status(200).json({
            success: true,
            data: {
                status: subscription.status,
                plan: subscription.planType,
                expiryDate: subscription.expiryDate,
                tradingViewId: subscription.tradingViewId
            }
        });

    } catch (error) {
        console.error('Get software status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get Pricing Plans (Softwares)
// @route   GET /api/software/plans
// @access  Public
const getPlans = async (req, res) => {
    try {
        const softwares = await Software.find({ status: 'published' }).sort({ displayOrder: 1 });

        res.status(200).json({
            success: true,
            data: softwares
        });
    } catch (error) {
        console.error('Get plans error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get Single Software with Plans
// @route   GET /api/software/:id
// @access  Public
const getSoftwareById = async (req, res) => {
    try {
        const software = await Software.findById(req.params.id);

        if (!software) {
            return res.status(404).json({
                success: false,
                message: 'Software not found'
            });
        }

        res.status(200).json({
            success: true,
            data: software
        });
    } catch (error) {
        console.error('Get software by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};


// Admin Controllers

// @desc    Create software plan
// @route   POST /api/software
// @access  Private/Admin
const createSoftware = async (req, res) => {
    try {
        const software = await Software.create(req.body);
        res.status(201).json({
            success: true,
            data: software
        });
    } catch (error) {
        console.error('Create software error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get all softwares (including drafts for admin)
// @route   GET /api/software
// @access  Private/Admin
const getSoftwares = async (req, res) => {
    try {
        const softwares = await Software.find().sort({ displayOrder: 1 });
        res.status(200).json({
            success: true,
            data: softwares
        });
    } catch (error) {
        console.error('Get softwares error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Update software plan
// @route   PUT /api/software/:id
// @access  Private/Admin
const updateSoftware = async (req, res) => {
    try {
        const software = await Software.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!software) {
            return res.status(404).json({
                success: false,
                message: 'Software not found'
            });
        }

        res.status(200).json({
            success: true,
            data: software
        });
    } catch (error) {
        console.error('Update software error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Delete software plan
// @route   DELETE /api/software/:id
// @access  Private/Admin
const deleteSoftware = async (req, res) => {
    try {
        const software = await Software.findById(req.params.id);

        if (!software) {
            return res.status(404).json({
                success: false,
                message: 'Software not found'
            });
        }

        await software.remove();

        res.status(200).json({
            success: true,
            message: 'Software plan deleted successfully'
        });
    } catch (error) {
        console.error('Delete software error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

module.exports = {
    submitActivation,
    getSoftwareStatus,
    getPlans,
    getSoftwareById,
    createSoftware,
    getSoftwares,
    updateSoftware,
    deleteSoftware
};

