import { Payment } from '../models/Payment';
import { Plan } from '../models/Plan';
import { PromoCode } from '../models/PromoCode';
import { IPayment } from '../models/Payment';
import { AppError } from '../middleware/errorHandler';
import { Types } from 'mongoose';

export class PaymentService {
  // Get user payments
  static async getUserPayments(userId: string) {
    try {
      return Payment.find({ user: new Types.ObjectId(userId), status: 'completed' })
        .populate('plan')
        .populate('user', 'name email role phone')
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      console.log(error);
      return [];
    }
  }

  // Get all payments
  static async getAllPayments(query: Record<string, any>) {
    try {
      return Payment.find(query)
        .populate('user', 'name email role phone')
        .populate('plan')
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      console.log(error);
      return [];
    }
  }

  // Get payment by ID
  static async getPaymentById(id: string) {
    try {
      const payment = await Payment.findById(id)
        .populate('user', 'name email role phone')
        .populate('plan')
        .lean();

      if (!payment) {
        throw new AppError('Payment not found', 404);
      }
      return payment;
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Create payment
  static async createPayment(paymentData: Partial<IPayment>) {
    try {
      return Payment.create(paymentData);
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Update payment status
  static async updatePayment(query: Record<string, any>,  data: {
    status?: 'pending' | 'completed' | 'failed',
    expiresAt?: Date,
    stripeSubscriptionId?: string
  }) {
    try {
      return await Payment.findOneAndUpdate(
        query,
        data,
        { new: true, runValidators: true }
      ).lean().populate('plan');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Get plan by ID
  static async getPlanById(planId: string) {
    try {
      return await Plan.findById(planId).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Get promo code
  static async getPromoCode(code: string) {
    try {
      return await PromoCode.findOne({ code, active: true }).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }
} 