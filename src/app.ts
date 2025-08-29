import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { config } from './config';
// import { logger, stream } from './utils/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import authRoutes from './routes/authRoutes';
import planRoutes from './routes/planRoutes';
import paymentRoutes from './routes/paymentRoutes';
import topUpRoutes from './routes/topUpRoutes';
import { rateLimit } from 'express-rate-limit';
import userRoutes from './routes/userRoutes';
import promoCodeRoutes from './routes/promoCodeRoutes';
import stripe from './utils/stripe';
import { PaymentService } from './services/paymentService';
import { scheduleTopUps } from './utils/scheduler';
import { DtoTopupPurchase, DtoTopupPurchaseFromJSON } from '@zenditplatform/zendit-sdk';
import { TopUpService } from './services/topUpService';
import { helperTopup } from './utils/topup';

// Create Express app
const app = express();

// Connect to MongoDB
mongoose.set('strictQuery', false); // Suppress deprecation warning
mongoose
  .connect(config.mongoUri)
  .then(() => {
    console.info('Connected to MongoDB');
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  });

// Schedule top-ups
scheduleTopUps();

// Stripe webhook endpoint needs raw body
app.post('/api/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];

  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig as string,
      config.stripeWebhookSecret
    );

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        if (session.payment_status === 'paid') {
          const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
          // Update payment status to completed
          const expiresAt = new Date(subscription.current_period_end * 1000);
          const payment = await PaymentService.updatePayment({ stripeSessionId: session.id }, { status: 'completed', expiresAt, stripeSubscriptionId: subscription.id });
          helperTopup(payment?._id?.toString() || '');
        } else {
          await PaymentService.updatePayment({ stripeSessionId: session.id }, { status: 'failed' });
        }
        break;
      case 'invoice.payment_succeeded':
        const invoice = event.data.object;
        if (invoice.billing_reason === 'subscription_cycle') {
          // Update subscription payment status to completed
          const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
          const expiresAt = new Date(subscription.current_period_end * 1000);
          await PaymentService.updatePayment({ stripeSubscriptionId: invoice.id }, { status: 'completed', expiresAt, stripeSubscriptionId: subscription.id });
        } else {
          await PaymentService.updatePayment({ stripeSubscriptionId: invoice.id }, { status: 'failed' });
        }
        break;
      case 'invoice.payment_failed':
        const failedInvoice = event.data.object;
        // Update subscription payment status to failed
        await PaymentService.updatePayment({ stripeSubscriptionId: failedInvoice.id }, { status: 'failed' });
        break;
      case 'customer.subscription.deleted':
        const subscription = event.data.object;
        // Update subscription payment status to failed when cancelled
        await PaymentService.updatePayment({ stripeSubscriptionId: subscription.id }, { status: 'failed' });
        break;
      default:
        console.info(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (err) {
    console.error('Webhook Error:', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});

export const mtuWebhook = express.Router();

const bodyParser = require('body-parser');
const jsonParser = bodyParser.json();

// Called by Zendit with response to MTU transaction
mtuWebhook.post("/webhook/mtu", jsonParser, (req, res) => {
  try {
    // Check validity of webhook format
    const response: DtoTopupPurchase = DtoTopupPurchaseFromJSON(req.body);
    // Process the webhook asynchrnously to acknowledge the webhook from Zendit
    processWebhook(response);
  } catch (error) {
    // Throw a 500 error to Zendit due to malformed data 
    console.log(error);
  }
  // Return a 200 success to Zendit
  res.status(200).send("OK")
});

// Process MTU response async so webhook can return response to Zendit upon receipt
async function processWebhook(content: DtoTopupPurchase) {
  let status: 'pending' | 'completed' | 'failed';
  switch (content.status) {
    case 'PENDING':
    case 'ACCEPTED':
    case 'AUTHORIZED':
    case 'IN_PROGRESS':
      status = 'pending';
      break;
    case 'DONE':
      status = 'completed';
      break;
    case 'FAILED':
      status = 'failed';
      break;
    default:
      status = 'failed';
  }
  await TopUpService.updateStatus(content.transactionId, status);
}

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(morgan('combined')); // HTTP request logging

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
});
app.use('/api', limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/promo-codes', promoCodeRoutes);
app.use('/api/topups', topUpRoutes);
app.use('/api/mtu', mtuWebhook);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
const PORT = config.port || 3333;
app.listen(PORT, () => {
  console.info(`Server is running on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  console.error('Unhandled Rejection:', err);
  // Close server & exit process
  process.exit(1);
});

export default app;