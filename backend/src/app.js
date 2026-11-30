const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const paymentRoutes = require('./routes/payments');
const userRoutes = require('./routes/users');
const promoCodeRoutes = require('./routes/promoCodes');
const adminRoutes = require('./routes/admin');
const { createPublicLead } = require('./controllers/leadsController');
const publicLeadsRouter = require('./routes/publicLeads');

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// Behind Hostinger's reverse proxy, trust X-Forwarded-* so rate limiting sees the real client IP
app.set('trust proxy', 1);

// CORS: allow the live frontend plus local dev.
// FRONTEND_URL can hold a comma-separated list of additional origins.
const DEFAULT_ORIGINS = [
  'https://digiwealthhq.com',
  'https://www.digiwealthhq.com',
  'https://latest.digicorewealthbuilders.com',
  'http://localhost:5173',
];
const configuredOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const allowedOrigins = [...new Set([...DEFAULT_ORIGINS, ...configuredOrigins])];

app.use(cors({
  origin(origin, callback) {
    // Requests with no Origin header (curl, server-to-server) are allowed
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true
}));

// Logging
app.use(morgan('combined'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint (also reports whether MongoDB is connected)
app.get('/health', (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: 'OK',
    message: 'Digi Wealth API is running',
    database: databaseConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// If MongoDB is not connected, answer API calls right away with 503 instead of
// letting each request hang until Mongoose's 60-second buffer timeout.
app.use('/api', (req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();
  return res.status(503).json({
    success: false,
    message: 'Database not connected. Check DATABASE_URL and the MongoDB Atlas network access list.'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/promocodes', promoCodeRoutes);
app.use('/api/software', require('./routes/software'));
app.use('/api/public/blogs', require('./routes/publicBlogs'));
// Unified leads: explicit POST so path always resolves (also under /api/public/leads for legacy clients)
app.post('/api/leads', createPublicLead);
app.use('/api/public/leads', publicLeadsRouter);
app.use('/api/admin', adminRoutes);

// CORS configuration for payments (Razorpay needs specific headers)
app.use('/api/payments/webhook', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Razorpay-Signature');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

module.exports = app;
