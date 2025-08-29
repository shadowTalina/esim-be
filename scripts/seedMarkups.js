const mongoose = require('mongoose');
const { config } = require('../config.js');
const { Markup } = require('../models/Markup.js');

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

const defaultMarkups = [
  {
    serviceType: 'topup',
    percentage: 5.0, // 5% markup for topup
  },
  {
    serviceType: 'paybill',
    percentage: 7.0, // 7% markup for paybill
  },
  {
    serviceType: 'backend-paybill',
    percentage: 8.0, // 8% markup for backend-paybill
  },
];

async function seedMarkups() {
  try {
    console.log('Starting markup seeding...');

    for (const markupData of defaultMarkups) {
      // Check if markup already exists for this service type
      const existingMarkup = await Markup.findOne({ serviceType: markupData.serviceType });
      
      if (existingMarkup) {
        console.log(`Markup for ${markupData.serviceType} already exists, skipping...`);
        continue;
      }

      // Create new markup
      const markup = await Markup.create(markupData);
      console.log(`Created markup for ${markupData.serviceType}:`, {
        id: markup._id,
        percentage: markup.percentage,
      });
    }

    console.log('Markup seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding markups:', error);
  } finally {
    mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the seeding function
seedMarkups(); 