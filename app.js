const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const { config } = require('./config.js');
// import { logger, stream } from './utils/logger';
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler.js');
const authRoutes = require('./routes/authRoutes.js');
const planRoutes = require('./routes/planRoutes.js');
const paymentRoutes = require('./routes/paymentRoutes.js');
const topUpRoutes = require('./routes/topUpRoutes.js');
const productRoutes = require('./routes/productRoutes.js');
const { rateLimit } = require('express-rate-limit');
const userRoutes = require('./routes/userRoutes.js');
const promoCodeRoutes = require('./routes/promoCodeRoutes.js');
const markupRoutes = require('./routes/markupRoutes.js');
const contactRoutes = require('./routes/contactRoutes.js');
const Stripe = require('stripe');

const { PaymentService } = require('./services/paymentService.js');
const { PromoCodeService } = require('./services/promoCodeService.js');



const { helperTopup } = require('./utils/topup.js');
const { protect } = require('./middleware/authMiddleware.js');


// Create Express app
const app = express();
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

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
// scheduleTopUps();


app.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  console.log('Webhook triggered');

  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      config.stripeWebhookSecret
    );

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        console.log('Session:', session);

        if (session.payment_status === 'paid') {
          const metadata = session.metadata;
          console.log('Metadata:', metadata);

          const paymentId = metadata?.payment_id;
          if (paymentId) {
            const existingPayment = await PaymentService.getPaymentById(paymentId);
            if (!existingPayment || existingPayment.status !== 'completed') {
              await PaymentService.updatePayment(
                { _id: paymentId },
                { status: 'completed' }
              );

              // Increment promo code usage once payment is confirmed
              if (metadata?.promoCodeId) {
                await PromoCodeService.incrementUsage(metadata.promoCodeId);
              }

              // Trigger post-payment logic once
              await helperTopup(metadata);
            }
          }
        } else {
          const metadata = session.metadata;
          const paymentId = metadata?.payment_id;
          if (paymentId) {
            await PaymentService.updatePayment(
              { _id: paymentId },
              { status: 'failed' }
            );
          }
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object;
        const metadata = invoice.metadata;
        console.log('Invoice Metadata:', metadata);

        const paymentId = metadata?.payment_id;
        if (paymentId) {
          await PaymentService.updatePayment(
            { _id: paymentId },
            { status: 'completed' }
          );
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        const metadata = invoice.metadata;
        const paymentId = metadata?.payment_id;

        if (paymentId) {
          await PaymentService.updatePayment(
            { _id: paymentId },
            { status: 'failed' }
          );
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const metadata = subscription.metadata; // May not exist on subscription object

        const paymentId = metadata?.payment_id;
        if (paymentId) {
          await PaymentService.updatePayment(
            { _id: paymentId },
            { status: 'failed' }
          );
        }
        break;
      }

      default:
        console.info(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });

  } catch (err) {
    console.error('Webhook Error:', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});


// const mtuWebhook = express.Router();



const bodyParser = require('body-parser');
const { User } = require('./models/User.js');
const jsonParser = bodyParser.json();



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
app.use('/api/markups', markupRoutes);
app.use('/api/contacts', contactRoutes);
// app.use('/api/mtu', mtuWebhook);
app.use('/api/products', protect , productRoutes)

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
const PORT = config.port || 3333;
app.listen(PORT, () => {
  console.info(`Server is running on port ${PORT}`);
});




// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  // Close server & exit process
  process.exit(1);
});

module.exports = app; 