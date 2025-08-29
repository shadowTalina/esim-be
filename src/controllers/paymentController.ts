import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { config } from '../config';
import { PaymentService } from '../services/paymentService';
import { createStripeCheckoutSession } from '../utils/stripe';
import { makePaymentSchema, updatePaymentStatusSchema } from '../validations/paymentValidation';
import { Types } from 'mongoose';
import { helperTopup } from '../utils/topup';

// Get all payments for a user
export const getUserPayments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payments = await PaymentService.getUserPayments(req?.user?._id);

    res.status(200).json({
      status: 'success',
      data: payments,
    });
  } catch (error) {
    next(error);
  }
};

// Get all payments (admin only)
export const getAllPayments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status = 'completed', user = null } = req.query;
    const payments = await PaymentService.getAllPayments({ status, ...(user && { user: new Types.ObjectId(user as string) }) });

    res.status(200).json({
      status: 'success',
      data: payments,
    });
  } catch (error) {
    next(error);
  }
};

// Make a new payment
export const makePayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { error } = makePaymentSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

      const { planId, promoCode, phone } = req.body;

    const plan = await PaymentService.getPlanById(planId);
    if (!plan) {
      return next(new AppError('Plan not found', 404));
    }

    if (plan.status !== 'active') {
      return next(new AppError('Plan is not active', 400));
    }

    let discountPercentage = 0;
    let discount = 0;

    if (promoCode) {
      const promoCodeDoc = await PaymentService.getPromoCode(promoCode);
      if (!promoCodeDoc) {
        return next(new AppError('Invalid or inactive promo code', 400));
      }
      discountPercentage = promoCodeDoc.discountPercentage;
      discount = (plan.amount * discountPercentage) / 100;
    }

    const finalAmount = plan.amount - discount;

    // Handle free plans
    if (finalAmount === 0) {
      const payment = await PaymentService.createPayment({
        user: req.user.id,
        amount: finalAmount,
        status: 'pending',
        plan: planId,
        promoCode,
        discountPercentage,
        discount,
        phone,
      });

      if (!payment) {
        return next(new AppError('Failed to create payment record', 500));
      }

      res.status(201).json({
        status: 'success',
        data: {
          url: null,
          payment,
        },
      });
      helperTopup(payment?._id?.toString() || '');
      return;
    }

    // Create Stripe checkout session with optional discount
    const session = await createStripeCheckoutSession(
      plan.stripePriceId,
      req.user.email,
      req.user.id,
      `${config.frontendUrl}/payment-success`,
      `${config.frontendUrl}/payment-cancel`,
      discountPercentage,
    );
    if (!session) {
      return next(new AppError('Failed to create checkout session', 500));
    }

    const payment = await PaymentService.createPayment({
      user: req.user.id,
      amount: finalAmount,
      status: 'pending',
      plan: planId,
      promoCode,
      discountPercentage,
      discount,
      stripeSessionId: session.id,
      phone,
    });

    res.status(201).json({
      status: 'success',
      data: {
        url: session.url,
        payment,
      },
    });
  } catch (error) {
    next(error);
  }
};


// Update payment status
export const updatePaymentStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate request body
    const { error } = updatePaymentStatusSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { status } = req.body;
    const payment = await PaymentService.updatePayment({ _id: req.params.id }, { status });

    if (!payment) {
      return next(new AppError('Payment not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

// Get payment details
export const getPaymentDetails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payment = await PaymentService.getPaymentById(req.params.id);

    if (!payment) {
      return next(new AppError('Payment not found', 404));
    }

    // Check if user has permission to view this payment
    if (req.user.role !== 'admin' && payment?.user?._id?.toString() !== req.user.id?.toString()) {
      return next(new AppError('Not authorized to view this payment', 403));
    }

    res.status(200).json({
      status: 'success',
      data: payment,
    });
  } catch (error) {
    next(error);
  }
}; 