const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    credits: {
      type: Number,
      required: true,
      min: 0,
    },
    cost:{
      type:Number,
      required:true,
      min:0
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    stripeSessionId: {
      type: String,
    },
    route: {
      type: String,
      enum: ['topup', 'paybill', 'backend-paybill'],
      required: true,
    },
    productId: {
      type: String,
    
    },
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Plan',
    },
    promoCode: {
      type: mongoose.Schema.Types.ObjectId,
      ref:'PromoCode'
    },
  
    phone: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
paymentSchema.index({ user: 1 });
paymentSchema.index({ status: 1 });

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = { Payment }; 