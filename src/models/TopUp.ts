import mongoose, { Document, Schema } from 'mongoose';

export interface ITopUp extends Document {
  user: mongoose.Types.ObjectId;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  payment?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  transactionId: string;
}

const topUpSchema = new Schema<ITopUp>(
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
    payment: {
      type: Schema.Types.ObjectId,
      ref: 'Payment',
      required: true,
    },
    transactionId: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
topUpSchema.index({ user: 1 })

export const TopUp = mongoose.model<ITopUp>('TopUp', topUpSchema); 