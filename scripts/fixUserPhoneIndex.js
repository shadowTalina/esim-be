const mongoose = require('mongoose');
const { config } = require('../config.js');
const { User } = require('../models/User.js');

async function run() {
  console.info('Connecting to MongoDB:', config.mongoUri);
  await mongoose.connect(config.mongoUri);
  console.info('Connected. Checking indexes for collection: users');

  try {
    const indexesBefore = await User.collection.indexes();
    console.info('Current indexes:', indexesBefore);

    // Drop legacy index if present
    const hasLegacy = indexesBefore.some((i) => i.name === 'phone_1');
    if (hasLegacy) {
      console.info('Dropping legacy index phone_1 ...');
      try {
        await User.collection.dropIndex('phone_1');
        console.info('Dropped index phone_1');
      } catch (err) {
        console.warn('dropIndex(phone_1) warning:', err.message);
      }
    } else {
      console.info('Legacy index phone_1 not found (good).');
    }

    // Normalize data: remove phone where value is null so we can use sparse index
    console.info('Unsetting phone field on documents where phone is null ...');
    const unsetRes = await User.updateMany({ phone: null }, { $unset: { phone: '' } });
    console.info('Unset result:', unsetRes?.acknowledged, 'modified:', unsetRes?.modifiedCount);

    // Create unique sparse index on phone (compatible with older MongoDB versions)
    console.info('Creating unique sparse index on phone ...');
    try {
      await User.collection.createIndex({ phone: 1 }, { unique: true, sparse: true });
      console.info('Created unique sparse index on phone');
    } catch (err) {
      console.warn('createIndex warning:', err.message);
    }

    // Show final indexes
    const indexesAfter = await User.collection.indexes();
    console.info('Final indexes:', indexesAfter);
  } finally {
    await mongoose.disconnect();
    console.info('Disconnected');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});


