import mongoose, { Document, Schema } from 'mongoose';

export interface IPlan extends Document {
  status: 'active' | 'inactive';  
  amount: number;
  cycle: 'year'; // yearly now
  name: string;
  features: string[];
  topUpCycle: 'weekly' | 'monthly' | 'yearly' | '1 hour' | '3 months' | '6 months';
  topUpAmount: number;
  currency: string;
  stripeProductId: string;
  stripePriceId: string;
  zenditOfferId: string;
  operator: 'Orange' | 'Ooredoo' | 'TunisieTelecom'; // Orange, Ooredoo, TunisieTelecom
  createdAt: Date;
  updatedAt: Date;
}

const planSchema = new Schema<IPlan>(
  {
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    cycle: {
      type: String,
      enum: ['year'],
      default: 'year',
    },
    name: {
      type: String,
      required: true,
    },
    features: [{
      type: String,
    }],
    topUpCycle: {
      type: String,
      enum: ['weekly', 'monthly', 'yearly', '1 hour', '3 months', '6 months'],
      required: true,
    },
    topUpAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
    },
    stripeProductId: {
      type: String,
      required: true,
    },
    stripePriceId: {
      type: String,
      required: true,
    },
    zenditOfferId: {
      type: String,
      required: true,
    },
    operator: {
      type: String,
      enum: ['Orange', 'Ooredoo', 'TunisieTelecom'],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
planSchema.index({ status: 1 });

export const Plan = mongoose.model<IPlan>('Plan', planSchema); 