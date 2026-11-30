const Lead = require('../models/Lead');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeSource(raw) {
  const s = String(raw || '').toLowerCase();
  if (s === 'chatbot' || s.includes('chatbot')) return 'chatbot';
  if (s === 'popup' || s.includes('popup')) return 'popup';
  if (s === 'blog' || s.includes('blog')) return 'blog';
  if (s === 'contact' || s.includes('contact')) return 'contact';
  return 'website';
}

function normalizePhone(phone) {
  return String(phone || '').replace(/\s+/g, '').trim();
}

/**
 * POST /api/leads — unified public lead capture
 */
const createPublicLead = async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const name = String(body.name || '').trim();
    const phone = normalizePhone(body.phone);
    const email = String(body.email || '').trim();
    const interest = String(body.interest || '').trim();
    const message = String(body.message || '').trim();
    const city = String(body.city || '').trim();
    const source = normalizeSource(body.source);

    if (!name || name.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid name',
      });
    }

    if (!phone || phone.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid phone number',
      });
    }

    if (source === 'chatbot') {
      const allowed = ['Courses', 'Software', 'Investment', 'Business Consultation'];
      if (!interest || !allowed.includes(interest)) {
        return res.status(400).json({
          success: false,
          message: 'Please select a valid interest',
        });
      }
      if (!city || city.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid city',
        });
      }
    } else {
      if (!email || !EMAIL_RE.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid email address',
        });
      }
    }

    const lead = await Lead.create({
      name,
      phone,
      email: source === 'chatbot' ? '' : email,
      source,
      interest: source === 'chatbot' ? interest : interest || '',
      message,
      city: source === 'chatbot' ? city : city || '',
      consent: {
        given: body.consent === true,
        at: body.consent === true ? new Date() : null,
      },
    });

    res.status(201).json({
      success: true,
      data: {
        id: lead._id,
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        source: lead.source,
        interest: lead.interest,
        message: lead.message,
        city: lead.city,
        created_at: lead.createdAt,
      },
      message: 'Lead submitted successfully',
    });
  } catch (error) {
    console.error('Create lead error:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while submitting lead',
    });
  }
};

module.exports = {
  createPublicLead,
};
