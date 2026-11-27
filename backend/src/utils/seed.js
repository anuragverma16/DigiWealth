const mongoose = require('mongoose');
const Course = require('../models/Course');
const PromoCode = require('../models/PromoCode');
const User = require('../models/User');
require('dotenv').config();

const courses = [
  {
    title: 'Digi Wealth SD Pro V12 – Advanced Trading Software',
    slug: 'digicore-sd-pro-v12',
    description: 'Master advanced trading software techniques with Digi Wealth SD Pro V12. Learn algorithmic trading, automated strategies, and professional-grade trading tools for consistent profits.',
    shortDescription: 'Professional trading software mastery with automated strategies and algorithmic trading',
    instructor: 'Dr. James Peterson',
    instructorBio: '15+ years of experience in stock market analysis and trading',
    category: 'trading',
    level: 'advanced',
    price: 8999,
    originalPrice: 14999,
    duration: '60 hours',
    totalLessons: 180,
    totalHours: 60,
    thumbnail: 'https://images.pexels.com/photos/6802042/pexels-photo-6802042.jpeg?auto=compress&cs=tinysrgb&w=600',
    features: [
      'Lifetime Access',
      'Certificate of Completion',
      'Live Trading Sessions',
      'Community Access',
      'Mobile Access',
      'Downloadable Resources'
    ],
    learningObjectives: [
      'Understand stock market fundamentals',
      'Learn technical analysis',
      'Master risk management',
      'Develop trading strategies',
      'Practice with real market data'
    ],
    tags: ['stocks', 'trading', 'technical-analysis', 'fundamentals'],
    status: 'published',
    isFeatured: true,
    curriculum: [
      {
        sectionTitle: 'Introduction to Stock Markets',
        lessons: [
          { title: 'What is Stock Market?', duration: '15 min', description: 'Basic concepts and terminology' },
          { title: 'How Stock Exchanges Work', duration: '20 min', description: 'Understanding market mechanics' },
          { title: 'Types of Stocks and Securities', duration: '18 min', description: 'Different investment vehicles' }
        ]
      },
      {
        sectionTitle: 'Technical Analysis Fundamentals',
        lessons: [
          { title: 'Chart Reading Basics', duration: '25 min', description: 'Understanding price charts' },
          { title: 'Candlestick Patterns', duration: '30 min', description: 'Common chart patterns' },
          { title: 'Support and Resistance', duration: '22 min', description: 'Key price levels' }
        ]
      }
    ]
  },
  {
    title: 'Technical Analysis Pro',
    slug: 'technical-analysis-pro',
    description: 'Master chart patterns, indicators, and technical analysis tools used by professional traders to identify profitable opportunities.',
    instructor: 'Sarah Mitchell',
    category: 'analysis',
    level: 'intermediate',
    price: 1999,
    originalPrice: 3499,
    duration: '25 hours',
    totalLessons: 75,
    totalHours: 25,
    thumbnail: 'https://images.pexels.com/photos/7567443/pexels-photo-7567443.jpeg?auto=compress&cs=tinysrgb&w=600',
    features: [
      'Advanced Charting Tools',
      'Real-time Analysis',
      'Strategy Backtesting',
      'Personal Mentorship',
      'Trading Templates'
    ],
    status: 'published',
    isFeatured: true
  },
  {
    title: 'Options Trading Mastery',
    slug: 'options-trading-mastery',
    description: 'Learn to trade options with confidence. Understand calls, puts, spreads, and advanced strategies for consistent profits.',
    instructor: 'Michael Chen',
    category: 'trading',
    level: 'intermediate',
    price: 2499,
    originalPrice: 4299,
    duration: '30 hours',
    totalLessons: 90,
    totalHours: 30,
    thumbnail: 'https://images.pexels.com/photos/7567532/pexels-photo-7567532.jpeg?auto=compress&cs=tinysrgb&w=600',
    features: [
      'Options Calculator',
      'Weekly Live Q&A',
      'Strategy Templates',
      'Risk Analytics',
      'Portfolio Management'
    ],
    status: 'published',
    isFeatured: true
  },
  {
    title: 'Risk Management Essentials',
    slug: 'risk-management',
    description: 'Protect your capital and maximize returns with proven risk management techniques and position sizing strategies.',
    instructor: 'David Rodriguez',
    category: 'finance',
    level: 'all-levels',
    price: 1499,
    originalPrice: 2499,
    duration: '15 hours',
    totalLessons: 45,
    totalHours: 15,
    thumbnail: 'https://images.pexels.com/photos/7567486/pexels-photo-7567486.jpeg?auto=compress&cs=tinysrgb&w=600',
    features: [
      'Risk Assessment Tools',
      'Position Sizing Calculator',
      'Portfolio Diversification',
      'Stop Loss Strategies',
      'Performance Tracking'
    ],
    status: 'published',
    isFeatured: false
  }
];

const seedDatabase = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.DATABASE_URL);

    console.log('Connected to database for seeding...');

    // Clear existing courses
    await Course.deleteMany({});
    console.log('Cleared existing courses...');

    // Insert new courses
    const createdCourses = await Course.insertMany(courses);
    console.log(`Seeded ${createdCourses.length} courses successfully`);

    // Calculate ratings for existing courses
    for (const course of createdCourses) {
      // Add some sample reviews for featured courses
      if (course.isFeatured) {
        course.reviews = [
          {
            user: new mongoose.Types.ObjectId(),
            rating: 5,
            comment: 'Excellent course! Very comprehensive and well explained.',
            createdAt: new Date()
          },
          {
            user: new mongoose.Types.ObjectId(),
            rating: 4,
            comment: 'Great content and practical examples.',
            createdAt: new Date()
          },
          {
            user: new mongoose.Types.ObjectId(),
            rating: 5,
            comment: 'Highly recommended for anyone serious about trading.',
            createdAt: new Date()
          }
        ];
        course.calculateAverageRating();
        await course.save();
      }
    }

    // Create admin user
    const adminExists = await User.findOne({ email: 'admin@digicore.com' });
    if (!adminExists) {
      await User.create({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@digicore.com',
        password: 'admin123', // In production, use a strong password
        role: 'admin'
      });
      console.log('Admin user created: admin@digicore.com / admin123');
    }

    // Seed promo codes
    const promoCodes = [
      {
        code: 'WELCOME20',
        description: 'Welcome discount for new users',
        discountType: 'percentage',
        discountValue: 20,
        maxDiscount: 2000,
        minOrderValue: 1000,
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        isActive: true,
        usageLimit: 100
      },
      {
        code: 'SAVE500',
        description: 'Flat ₹500 off on orders above ₹3000',
        discountType: 'flat',
        discountValue: 500,
        minOrderValue: 3000,
        expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
        isActive: true,
        usageLimit: 50
      },
      {
        code: 'TRADING15',
        description: '15% off on trading courses',
        discountType: 'percentage',
        discountValue: 15,
        maxDiscount: 1500,
        minOrderValue: 2000,
        expiryDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
        isActive: true,
        applicableCategories: ['trading'],
        usageLimit: 200
      }
    ];

    // Clear existing promo codes
    await PromoCode.deleteMany({});
    console.log('Cleared existing promo codes...');

    // Insert new promo codes
    const createdPromoCodes = await PromoCode.insertMany(promoCodes);
    console.log(`Seeded ${createdPromoCodes.length} promo codes successfully`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

const clearDatabase = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    await Course.deleteMany({});
    console.log('Database cleared successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Clear database error:', error);
    process.exit(1);
  }
};

// Run based on command line arguments
if (process.argv[2] === '--clear') {
  clearDatabase();
} else {
  seedDatabase();
}
