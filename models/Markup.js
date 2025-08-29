const mongoose = require('mongoose');

const markupSchema = new mongoose.Schema(
  {
    serviceType: {
      type: String,
      required: [true, 'Service type is required'],
      enum: ['topup', 'paybill', 'backend-paybill'],
      unique: true,
    },
    percentage: {
      type: Number,
      required: [true, 'Percentage is required'],
      min: [0, 'Percentage cannot be negative'],
      max: [100, 'Percentage cannot exceed 100%'],
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
markupSchema.index({ serviceType: 1 });

const Markup = mongoose.model('Markup', markupSchema);

module.exports = { Markup }; 