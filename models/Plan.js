const mongoose = require('mongoose');

const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    credits: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      default: 'EGP',
    },
    uquidId: {
      type: String,
      required: true,
    },
    stripeProductId: {
      type: String,
    },
    stripePriceId: {
      type: String,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
planSchema.index({ status: 1 });
planSchema.index({ stripeProductId: 1 });

const Plan = mongoose.model('Plan', planSchema);

module.exports = { Plan }; 