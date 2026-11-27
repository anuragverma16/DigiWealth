const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Please add a phone number'],
      trim: true,
    },
    email: {
      type: String,
      default: '',
      trim: true,
      validate: {
        validator(v) {
          if (!v) return true;
          return /^\S+@\S+\.\S+$/.test(v);
        },
        message: 'Please add a valid email',
      },
    },
    message: {
      type: String,
      default: '',
      trim: true,
    },
    source: {
      type: String,
      default: 'website',
      trim: true,
      index: true,
    },
    interest: {
      type: String,
      default: '',
      trim: true,
    },
    city: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Closed'],
      default: 'New',
    },
    // Proof of the visitor's consent to be contacted (kept as evidence)
    consent: {
      given: { type: Boolean, default: false },
      at: { type: Date, default: null },
    },
  },
  {
    timestamps: true,
    collection: 'leads',
  }
);

module.exports = mongoose.model('Lead', leadSchema);
