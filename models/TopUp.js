const mongoose = require('mongoose');

const topUpSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    totalCredits: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'partial'],
      default: 'pending',
    },
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Plan',
    },
    batches: {
      type: Array,
      default: [],
    },
    batchIds: {
      type: Array,
      default: [],
    },
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment',
    },
    transactionId: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
topUpSchema.index({ user: 1 })

const TopUp = mongoose.model('TopUp', topUpSchema);

module.exports = { TopUp }; 