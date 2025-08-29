import Stripe from 'stripe';
import { config } from '../config';

const stripe = new Stripe(config.stripeSecretKey!, {
  apiVersion: '2023-10-16'
});

/**
 * Creates a Stripe Checkout Session for a subscription.
 * Optionally applies a one-time discount via a dynamically created coupon.
 * 
 * @param priceId - The Stripe price ID for the subscription plan
 * @param customerEmail - Email address of the customer
 * @param userId - Internal user ID to track in metadata
 * @param successUrl - Redirect URL after successful payment
 * @param cancelUrl - Redirect URL if the user cancels
 * @param discountPercentage - Optional discount to apply (in %)
 * 
 * @returns Stripe Checkout Session object
 */
export const createStripeCheckoutSession = async (
  priceId: string,
  customerEmail: string,
  userId: string,
  successUrl: string,
  cancelUrl: string,
  discountPercentage?: number,
) => {
  try {
    let couponId: string | null = null;

    // Create a one-time Stripe coupon if a discount percentage is provided
    if (discountPercentage && discountPercentage > 0) {
      couponId = await findExistingCoupon(discountPercentage);

      if (!couponId) {
        const newCoupon = await stripe.coupons.create({
          percent_off: discountPercentage,
          duration: 'once',
        });
        couponId = newCoupon.id;
      }
    }

    // Create the Stripe Checkout Session
    return stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer_email: customerEmail,
      metadata: {
        userId,
      },
      // Apply discount coupon if it exists
      ...(couponId
        ? {
          discounts: [
            {
              coupon: couponId,
            },
          ],
        }
        : {}),
    });
  } catch (error) {
    console.error(error);
    return null;
  }
};

/**
 * Try to find an existing Stripe coupon with the same percent_off and 'once' duration
 */
const findExistingCoupon = async (discountPercentage: number): Promise<string | null> => {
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

export const createStripeProduct = async (name: string, features: string[]) => {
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

export const createStripePrice = async (
  productId: string,
  amount: number,
  currency: string,
  interval: Stripe.Price.Recurring.Interval,
  name: string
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

export const updateStripePrice = async (
  priceId: string,
  metadata: {
    amount?: number;
    currency?: string;
    cycle?: string;
  }
) => {
  try {
    return stripe.prices.update(priceId, { metadata });
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const getStripeProduct = async (productId: string) => {
  try {
    return stripe.products.retrieve(productId);
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const getStripePrice = async (priceId: string) => {
  try {
    return stripe.prices.retrieve(priceId);
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const listStripePrices = async () => {
  try {
    return stripe.prices.list({
      expand: ['data.product']
    });
  } catch (error) {
    console.error(error);
    return null;
  }
};

export default stripe; 