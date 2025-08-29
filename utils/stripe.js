const Stripe = require('stripe');
const { config } = require('../config.js');
const { AppError } = require('../middleware/errorHandler.js');

const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2023-10-16'
});

/**
 * Creates a Stripe Checkout Session for a one-time payment.
 * 
 * @param amount - The payment amount in the base currency (e.g., EGP)
 * @param customerEmail - Email address of the customer
 * @param userId - Internal user ID to track in metadata
 * @param successUrl - Redirect URL after successful payment
 * @param cancelUrl - Redirect URL if the user cancels
 * @param route - The payment route (topup, paybill, or backend-paybill)
 * @param phone - Customer phone number
 * @param credits - Number of credits for the payment
 * @param productId - The product/offer ID for the topup
 * 
 * @returns Stripe Checkout Session object
 */
const createStripeCheckoutSession = async (
  amount,
  customerEmail,
  userId,
  successUrl,
  cancelUrl,
  route,
  phone,
  credits,
  productId,
  payment_id,
  promoCodeId,
  promoCodeCode
) => {
  try {
    console.log(amount*100);
    // Create the Stripe Checkout Session for one-time payment
    return stripe.checkout.sessions.create({
  payment_method_types: ['card'],
  line_items: [
    {
      price_data: {
        currency: 'egp', // Egyptian Pound
        product_data: {
          name: `${route === 'topup' ? 'Top-Up' : route === 'paybill' ? 'Pay Bill' : 'Backend Pay Bill'} - ${credits} Credits`,
          description: `${route === 'topup' ? 'Mobile Top-Up' : route === 'paybill' ? 'Bill Payment' : 'Backend Bill Payment'} for ${phone}`,
        },
        unit_amount: Math.round(amount * 100), // amount in piasters
      },
      quantity: 1,
    },
  ],
  mode: 'payment',
  success_url: successUrl,
  cancel_url: cancelUrl,
  customer_email: customerEmail,
  locale: 'auto',
    metadata: {
    userId,
    route,
    phone,
    credits: credits.toString(),
    productId,
      payment_id: payment_id.toString(),
      promoCodeId: promoCodeId ? String(promoCodeId) : undefined,
      promoCodeCode: promoCodeCode || undefined,
  },
});

  } catch (error) {
    console.error('Stripe Checkout Session creation failed:', error);
    const statusCode = error?.raw?.statusCode || error?.statusCode || 400;
    const message = error?.raw?.message || error?.message || 'Stripe request failed';
    throw new AppError(message, statusCode);
  }
};

/**
 * Try to find an existing Stripe coupon with the same percent_off and 'once' duration
 */
const findExistingCoupon = async (discountPercentage) => {
  try {
    const coupons = await stripe.coupons.list({ limit: 100 });

    const match = coupons?.data?.find(
      (coupon) =>
        coupon?.percent_off === discountPercentage &&
        coupon?.duration === 'once' &&
        !coupon?.deleted
    );

    return match?.id || null;
  } catch (error) {
    console.error(error);
    return null;
  }
};

const createStripeProduct = async (name, features) => {
  try {
    return stripe.products.create({
      name,
      features: features.map((feature) => ({ name: feature })),
      description: features.join(', ')
    });
  } catch (error) {
    console.error(error);
    return null;
  }
};

const createStripePrice = async (
  productId,
  amount,
  currency,
  interval,
  name
) => {
  try {
    return stripe.prices.create({
      product: productId,
      unit_amount: amount * 100, // Convert to cents
      currency,
      recurring: {
        interval
      },
      nickname: name,
    });
  } catch (error) {
    console.error(error);
    return null;
  }
};

const updateStripePrice = async (
  priceId,
  metadata
) => {
  try {
    return stripe.prices.update(priceId, { metadata });
  } catch (error) {
    console.error(error);
    return null;
  }
};

const getStripeProduct = async (productId) => {
  try {
    return stripe.products.retrieve(productId);
  } catch (error) {
    console.error(error);
    return null;
  }
};

const getStripePrice = async (priceId) => {
  try {
    return stripe.prices.retrieve(priceId);
  } catch (error) {
    console.error(error);
    return null;
  }
};

const listStripePrices = async () => {
  try {
    return stripe.prices.list({
      expand: ['data.product']
    });
  } catch (error) {
    console.error(error);
    return null;
  }
};

module.exports = {
  createStripeCheckoutSession,
  createStripeProduct,
  createStripePrice,
  updateStripePrice,
  getStripeProduct,
  getStripePrice,
  listStripePrices,
  default: stripe
}; 