const { AppError } = require('../middleware/errorHandler.js');
const { config } = require('../config.js');
const { PaymentService } = require('../services/paymentService.js');
const { MarkupService } = require('../services/markupService.js');
const { PromoCodeService } = require('../services/promoCodeService.js');
const { createStripeCheckoutSession } = require('../utils/stripe.js');
const { makePaymentSchema, updatePaymentStatusSchema } = require('../validations/paymentValidation.js');
const { Types } = require('mongoose');
const { helperTopup } = require('../utils/topup.js');
const { Markup } = require('../models/Markup.js');

// Get all payments for a user
const getUserPayments = async (req, res, next) => {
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
const getAllPayments = async (req, res, next) => {
  try {
    const { status = 'completed', user = null } = req.query;
    const payments = await PaymentService.getAllPayments({ status, ...(user && { user: new Types.ObjectId(user) }) });

    res.status(200).json({
      status: 'success',
      data: payments,
    });
  } catch (error) {
    next(error);
  }
};

// Make a new payment
const makePayment = async (req, res, next) => {
  try {
    const { error } = makePaymentSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { route, credits, billCost, promoCode, phone, productId } = req.body;

    // Validate productId is provided
    if (!productId) {
      return next(new AppError('Product ID is required', 400));
    }

    // Get markup for the route
    const markup = await MarkupService.getMarkupByServiceType(route);
    if (!markup) {
      return next(new AppError(`Markup not found for ${route} service`, 404));
    }

    let finalCredits = 0;
    let finalCost = 0;
    let promoCodeDoc = null;
    let selectedProductId = productId;

    // Handle promo code if provided
    if (promoCode) {
      const validationResult = await PromoCodeService.validatePromoCode(promoCode, selectedProductId, route);
      if (!validationResult.valid) {
        return next(new AppError(validationResult.message, 400));
      }
      promoCodeDoc = validationResult.promoCode;
    }

    // Calculate based on route
    if (route === 'topup') {
      finalCredits = credits;
      finalCost = credits * (markup.percentage);
      
      // Apply promo code discount if available
      if (promoCodeDoc) {
        const discount = finalCost * (promoCodeDoc.discountPercentage / 100);
        finalCost = finalCost - discount;
      }
    } else if (route === 'paybill') {
      const thirdMarkup= await Markup.findOne({serviceType:'backend-paybill'});
    
      finalCost = billCost;
      finalCredits=finalCost * (thirdMarkup?.percentage);
      
      // Apply promo code discount if available
      if (promoCodeDoc) {
        const discount = finalCost * (promoCodeDoc.discountPercentage / 100);
     
        finalCost = finalCost - discount;
      }
    }

  

    // Handle free payments (when cost becomes 0 after promo code)
    if (finalCost <= 0) {
      const payment = await PaymentService.createPayment({
        user: req.user.id,
        credits: finalCredits,
        cost: 0,
        status: 'completed', // Mark as completed since it's free
        route,
        plan: selectedProductId,
        promoCode: promoCodeDoc ? promoCodeDoc._id : null,
        phone,
      });

      if (!payment) {
        return next(new AppError('Failed to create payment record', 500));
      }

      // Increment promo code usage only after creating the free payment
      if (promoCodeDoc) {
        await PromoCodeService.incrementUsage(promoCodeDoc._id);
      }

      // Trigger topup immediately for free payments with proper metadata
      await helperTopup({
        userId: req.user.id,
        phone,
        credits: parseInt(finalCredits),
        productId: selectedProductId,
        route,
        payment_id: payment._id?.toString() || '',
      });

      res.status(201).json({
        status: 'success',
        data: {
          url: null,
          payment,
        },
      });
      return;
    }

     const payment = await PaymentService.createPayment({
      user: req.user.id,
      credits: finalCredits,
      cost: finalCost,
      status: 'pending',
      route,
      plan:selectedProductId,
      promoCode: promoCodeDoc ? promoCodeDoc._id : null,
      phone,
    });

    // Create Stripe checkout session for one-time payment
    const session = await createStripeCheckoutSession(
      finalCost,
      req.user.email,
      req.user.id,
      `${config.frontendUrl}/payment-success`,
      `${config.frontendUrl}/payment-cancel`,
      route,
      phone,
      parseInt(finalCredits),
      selectedProductId,
      payment._id,
      promoCodeDoc ? promoCodeDoc._id?.toString() : undefined,
      promoCodeDoc ? promoCodeDoc.code : undefined
    );
   
    
    if (!session) {
      return next(new AppError('Failed to create checkout session', 500));
    }

   

    res.status(201).json({
      status: 'success',
      data: {
        url: session.url,
       
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update payment status
const updatePaymentStatus = async (req, res, next) => {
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

    // If payment is completed, trigger topup
    if (status === 'completed') {
      helperTopup(payment?._id?.toString() || '');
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
const getPaymentDetails = async (req, res, next) => {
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

module.exports = {
  getUserPayments,
  getAllPayments,
  makePayment,
  updatePaymentStatus,
  getPaymentDetails
}; 