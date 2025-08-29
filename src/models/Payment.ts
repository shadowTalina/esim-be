import mongoose, { Document, Schema } from 'mongoose';

export interface IPayment extends Document {
  user: mongoose.Types.ObjectId;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  stripeSessionId?: string;
  stripeSubscriptionId?: string;
  plan?: mongoose.Types.ObjectId;
  promoCode?: string;
  discountPercentage?: number;
  discount?: number;
  expiresAt?: Date;
  lastTopUpTimestamp?: Date;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    stripeSessionId: {
      type: String,
    },
    stripeSubscriptionId: {
      type: String,
    },
    plan: {
      type: Schema.Types.ObjectId,
      ref: 'Plan',
    },
    promoCode: {
      type: String,
    },
    discountPercentage: {
      type: Number,
      min: 0,
    },
    discount: {
      type: Number,
      min: 0,
    },
    expiresAt: {
      type: Date,
    },
    lastTopUpTimestamp: {
      type: Date,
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

export const Payment = mongoose.model<IPayment>('Payment', paymentSchema); 