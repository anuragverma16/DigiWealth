const express = require('express');
const router = express.Router();
const { createPublicLead } = require('../controllers/leadsController');

// @route   POST /api/leads (and /api/public/leads)
// @desc    Unified lead capture (chatbot, popup, blog, contact, …)
// @access  Public
router.post('/', createPublicLead);

module.exports = router;
