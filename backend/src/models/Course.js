const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    slug: {
      type: String,
      unique: true, // ✅ ONLY INDEX HERE
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      maxlength: 1000
    },
    shortDescription: {
      type: String,
      maxlength: 200
    },
    instructor: {
      type: String,
      required: true
    },
    instructorBio: String,
    instructorImage: String,
    category: {
      type: String,
      enum: ['trading', 'investing', 'finance', 'analysis', 'other'],
      default: 'trading'
    },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'all-levels'],
      default: 'beginner'
    },
    language: {
      type: String,
      default: 'English'
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    originalPrice: {
      type: Number,
      min: 0
    },
    currency: {
      type: String,
      default: 'INR'
    },
    duration: {
      type: String,
      required: true
    },
    totalLessons: {
      type: Number,
      required: true,
      min: 1
    },
    totalHours: {
      type: Number,
      min: 0.5
    },
    thumbnail: {
      type: String,
      required: true
    },
    trailerVideo: String,

    features: [{ type: String, trim: true }],
    learningObjectives: [{ type: String, trim: true }], // Keeping for backward compatibility
    highlights: [{ type: String, trim: true }], // New field for "What You'll Learn"
    prerequisites: [{ type: String, trim: true }],

    // New field for bonuses
    bonuses: [
      {
        title: { type: String, required: true },
        value: { type: String, required: true },
        description: { type: String }
      }
    ],

    // New field for modules (backend for CourseDetails.jsx)
    modules: [
      {
        title: { type: String, required: true },
        duration: { type: String },
        lessons: { type: Number },
        topics: [{ type: String }]
      }
    ],

    curriculum: [
      {
        sectionTitle: { type: String, required: true },
        lessons: [
          {
            title: { type: String, required: true },
            duration: String,
            description: String,
            videoUrl: String,
            resources: [
              {
                name: String,
                url: String,
                type: {
                  type: String,
                  enum: ['pdf', 'link', 'file']
                }
              }
            ],
            isPreview: { type: Boolean, default: false }
          }
        ]
      }
    ],

    rating: {
      average: { type: Number, min: 0, max: 5, default: 0 },
      count: { type: Number, default: 0 }
    },

    reviews: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        rating: { type: Number, min: 1, max: 5 },
        comment: { type: String, maxlength: 500 },
        createdAt: { type: Date, default: Date.now }
      }
    ],

    enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    totalStudents: { type: Number, default: 0 },

    tags: [{ type: String, trim: true, lowercase: true }],

    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft'
    },
    isFeatured: { type: Boolean, default: false },

    discountPercentage: { type: Number, min: 0, max: 100, default: 0 },
    discountValidUntil: Date,

    metaTitle: String,
    metaDescription: String,
    keywords: [String]
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

/* ================== VIRTUALS ================== */

courseSchema.virtual('discountedPrice').get(function () {
  if (
    this.discountPercentage > 0 &&
    this.discountValidUntil &&
    this.discountValidUntil > new Date()
  ) {
    return this.price * (1 - this.discountPercentage / 100);
  }
  return this.price;
});

courseSchema.virtual('savings').get(function () {
  if (this.originalPrice && this.originalPrice > this.price) {
    return this.originalPrice - this.price;
  }
  return 0;
});

/* ================== SLUG GENERATOR ================== */

courseSchema.pre('save', function (next) {
  if (this.isModified('title') || this.isNew) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .trim();
  }
  next();
});

/* ================== INDEXES (NO DUPLICATES) ================== */

courseSchema.index({ category: 1, level: 1 });
courseSchema.index({ price: 1 });
courseSchema.index({ 'rating.average': -1 });
courseSchema.index({ createdAt: -1 });
courseSchema.index({ title: 'text', description: 'text' });

/* ================== STATICS & METHODS ================== */

courseSchema.statics.findPublished = function () {
  return this.find({ status: 'published' });
};

courseSchema.statics.findFeatured = function () {
  return this.find({ status: 'published', isFeatured: true });
};

courseSchema.methods.calculateAverageRating = function () {
  if (!this.reviews.length) {
    this.rating.average = 0;
    this.rating.count = 0;
    return;
  }
  const sum = this.reviews.reduce((a, r) => a + r.rating, 0);
  this.rating.average = sum / this.reviews.length;
  this.rating.count = this.reviews.length;
};

module.exports = mongoose.model('Course', courseSchema);
