const { AppError } = require('../middleware/errorHandler.js');
const { PlanService } = require('../services/planService.js');
const stripe = require('../utils/stripe.js');
const { createStripeProduct, createStripePrice, getStripeProduct, getStripePrice } = require('../utils/stripe.js');
const { createPlanSchema, updatePlanSchema } = require('../validations/planValidation.js');
const { getOfferById } = require('../utils/zendit.js');

// Get all plans (admin only)
const getAllPlans = async (req, res, next) => {
  try {

    // Get plans from our database
    const plans = await PlanService.getAllPlans();

    res.status(200).json({
      status: 'success',
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};

// Create a new plan
const createPlan = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = createPlanSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { name, amount, credits, currency, uquidId } = req.body;

    let product;
    let price;
    let plan;

    try {
      // Create plan in our database
      plan = await PlanService.createPlan({
        name,
        amount,
        credits,
        currency,
        uquidId
      });

    } catch (err) {
      // Clean up Stripe resources if database creation fails
      if (!plan) {
        // Handle cleanup if needed
      }
      return next(new AppError('Failed to create plan. Please try again.', 400));
    }

    if (!plan) {
      return next(new AppError('Plan creation failed', 400));
    }

    res.status(201).json({
      status: 'success',
      data: {
        _id: plan?._id,
        name: plan?.name,
        amount: plan?.amount,
        credits: plan?.credits,
        currency: plan?.currency
      }
    });

  } catch (error) {
    console.log(error);
    next(new AppError('An error occurred while creating the plan', 500));
  }
};

// Update plan
const updatePlan = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = updatePlanSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { id } = req.params;
    const data = req.body;

    // Get the existing plan
    const existingPlan = await PlanService.getPlanById(id);
    if (!existingPlan) {
      return next(new AppError('Plan not found', 404));
    }

    if (data.zenditOfferId) {
      // Check if offer exists in Zendit
      const offer = await getOfferById(data.zenditOfferId);
      if (!offer) {
        return next(new AppError('Zendit offer not found. Please provide a valid offer ID.', 404));
      }

      // Validate offer details
      if (!offer?.enabled) {
        return next(new AppError('This Zendit offer is currently disabled.', 400));
      }

      if (offer?.productType !== 'TOPUP' || !offer?.subTypes?.includes('Mobile Top Up')) {
        return next(new AppError('Invalid offer type. Must be a Mobile Top Up offer.', 400));
      }

      if (data?.operator && offer?.brand?.toLowerCase() !== data?.operator?.toLowerCase()) {
        return next(new AppError(`Operator mismatch. The offer belongs to ${offer.brand}, but ${data?.operator} was provided.`, 400));
      }
    }

    // Update plan in database
    const plan = await PlanService.updatePlan(id, data);
    if (!plan) {
      return next(new AppError('Failed to update plan', 500));
    }

    // Update Stripe price if amount or currency changed
    if (data.amount || data.currency) {
      // Check if amount and currency are actually different
      const amountChanged = data.amount && data.amount !== existingPlan.amount;
      const currencyChanged = data.currency && data.currency !== existingPlan.currency;

      if (amountChanged || currencyChanged) {
        try {
          const newAmount = data.amount || existingPlan.amount;
          const newCurrency = data.currency || existingPlan.currency;

          // Create new price in Stripe
          const newPrice = await createStripePrice(
            existingPlan.stripeProductId,
            newAmount,
            newCurrency,
            existingPlan.cycle,
            existingPlan.name
          );

          if (!newPrice) {
            PlanService.updatePlan(id, existingPlan);
            return next(new AppError('Failed to create price in Stripe', 500));
          }

          // Update plan with new price ID
          await PlanService.updatePlan(id, { stripePriceId: newPrice?.id });

          // Archive old price in Stripe
          await stripe.default.prices.update(existingPlan.stripePriceId, { active: false });

          // Update the response with new price ID
          plan.stripePriceId = newPrice?.id;
        } catch (stripeError) {
          console.error('Stripe price update failed:', stripeError);
          // Continue with database update even if Stripe fails
        }
      }
    }

    // Update Stripe product if name or features changed
    if (data.name || data.features) {
      // Check if name and features are actually different
      const nameChanged = data.name && data.name !== existingPlan.name;
      const featuresChanged = data.features && JSON.stringify(data.features) !== JSON.stringify(existingPlan.features);

      if (nameChanged || featuresChanged) {
        try {
          const newName = data.name || existingPlan.name;
          const newFeatures = data.features || existingPlan.features;

          await stripe.default.products.update(existingPlan.stripeProductId, {
            name: newName,
            features: newFeatures.map((feature) => ({ name: feature })),
            description: newFeatures.join(', ')
          });
        } catch (stripeError) {
          console.error('Stripe product update failed:', stripeError);
          // Continue with database update even if Stripe fails
        }
      }
    }

    res.status(200).json({
      status: 'success',
      data: plan
    });
  } catch (error) {
    next(new AppError('An error occurred while updating the plan', 500));
  }
};

// Delete plan
const deletePlan = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Get the existing plan
    const existingPlan = await PlanService.getPlanById(id);
    if (!existingPlan) {
      return next(new AppError('Plan not found', 404));
    }

    // Delete plan from database
    const deletedPlan = await PlanService.deletePlan(id);
    if (!deletedPlan) {
      return next(new AppError('Failed to delete plan', 500));
    }

    // Archive Stripe product and price
    try {
      await stripe.default.products.update(existingPlan.stripeProductId, { active: false });
      await stripe.default.prices.update(existingPlan.stripePriceId, { active: false });
    } catch (stripeError) {
      console.error('Stripe archive failed:', stripeError);
      // Continue even if Stripe operations fail
    }

    res.status(200).json({
      status: 'success',
      data: { message: 'Plan deleted successfully' }
    });
  } catch (error) {
    next(new AppError('An error occurred while deleting the plan', 500));
  }
};

// Get plan details
const getPlanDetails = async (req, res, next) => {
  try {
    const plan = await PlanService.getPlanById(req.params.id);

    if (!plan) {
      return next(new AppError('Plan not found', 404));
    }

    // Check if user has permission to view this plan
    if (req.user.role !== 'admin' && plan?._id?.toString() !== req.user.id?.toString()) {
      return next(new AppError('Not authorized to view this plan', 403));
    }

    // Get Stripe product details
    const stripeProduct = await getStripeProduct(plan.stripeProductId);
    const stripePrice = await getStripePrice(plan.stripePriceId);

    res.status(200).json({
      status: 'success',
      data: {
        ...plan,
        stripeProduct,
        stripePrice
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPlans,
  createPlan,
  updatePlan,
  deletePlan,
  getPlanDetails
}; 