const { Payment } = require('../models/Payment.js');
const { Plan } = require('../models/Plan.js');
const { PromoCode } = require('../models/PromoCode.js');
const { AppError } = require('../middleware/errorHandler.js');
const { Types } = require('mongoose');

class PaymentService {
  // Get user payments
  static async getUserPayments(userId) {
    try {
      return Payment.find({ user: new Types.ObjectId(userId), status: 'completed' })
        .populate('promoCode')
        .populate('user', 'name email role phone')
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      console.log(error);
      return [];
    }
  }

  // Get all payments
  static async getAllPayments(query) {
    try {
      return Payment.find(query)
        .populate('user', 'name email role phone')
        .populate('promoCode')
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      console.log(error);
      return [];
    }
  }

  // Get payment by ID
  static async getPaymentById(id) {
    try {
      const payment = await Payment.findById(id)
        .populate('user', 'name email role phone')
        .populate('promoCode')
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
  static async createPayment(paymentData) {
    try {
      return Payment.create(paymentData);
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Update payment status
  static async updatePayment(query, data) {
    try {
      return await Payment.findOneAndUpdate(
        query,
        data,
        { new: true, runValidators: true }
      ).populate('promoCode').lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Get plan by ID
  static async getPlanById(planId) {
    try {
      return await Plan.findById(planId).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Get promo code
  static async getPromoCode(code) {
    try {
      return await PromoCode.findOne({ code, active: true }).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Get payment by stripe session ID
  static async getPaymentByStripeSessionId(sessionId) {
    try {
      return await Payment.findOne({ stripeSessionId: sessionId })
        .populate('promoCode')
        .lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Update payment by stripe session ID
  static async updatePaymentByStripeSessionId(sessionId, data) {
    try {
      return await Payment.findOneAndUpdate(
        { stripeSessionId: sessionId },
        data,
        { new: true, runValidators: true }
      ).populate('promoCode').lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }
}

module.exports = { PaymentService }; 