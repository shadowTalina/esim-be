const mongoose = require('mongoose');
const { config } = require('../config.js');
const { PromoCode } = require('../models/PromoCode.js');
const { Plan } = require('../models/Plan.js');

// Connect to MongoDB
mongoose.set('strictQuery', false);
mongoose
  .connect(config.mongoUri)
  .then(() => {
    console.info('Connected to MongoDB');
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  });

const defaultPromoCodes = [
  {
    code: 'WELCOME10',
    discountPercentage: 10,
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    active: true,
    description: 'Welcome discount for new users',
    maxUsage: 100,
    usageCount: 0,
  },
  {
    code: 'SUMMER20',
    discountPercentage: 20,
    validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
    active: true,
    description: 'Summer special discount',
    maxUsage: 50,
    usageCount: 0,
  },
  {
    code: 'FLASH15',
    discountPercentage: 15,
    validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    active: true,
    description: 'Flash sale discount',
    maxUsage: 25,
    usageCount: 0,
  },
];

async function seedPromoCodes() {
  try {
    console.log('Starting promo code seeding...');

    // Get some existing plans to associate with promo codes
    const plans = await Plan.find({ status: 'active' }).limit(3);
    
    if (plans.length === 0) {
      console.log('No active plans found. Please create some plans first.');
      return;
    }

    console.log(`Found ${plans.length} active plans to associate with promo codes`);

    for (let i = 0; i < defaultPromoCodes.length; i++) {
      const promoCodeData = defaultPromoCodes[i];
      
      // Check if promo code already exists
      const existingPromoCode = await PromoCode.findOne({ code: promoCodeData.code });
      if (existingPromoCode) {
        console.log(`Promo code ${promoCodeData.code} already exists, skipping...`);
        continue;
      }

      // Associate with specific plans (if available)
      if (plans[i]) {
        promoCodeData.applicableProducts = [plans[i]._id];
        console.log(`Associating ${promoCodeData.code} with plan: ${plans[i].name}`);
      }

      const promoCode = await PromoCode.create(promoCodeData);
      console.log(`Created promo code: ${promoCode.code}`, {
        id: promoCode._id,
        discountPercentage: promoCode.discountPercentage,
        applicableProducts: promoCode.applicableProducts,
      });
    }

    console.log('Promo code seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding promo codes:', error);
  } finally {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  }
}

seedPromoCodes(); 