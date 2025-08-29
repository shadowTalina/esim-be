const mongoose = require('mongoose');
const { User } = require('../models/User.js');
const { config } = require('../config.js');

const adminData = {
  name: 'Admin User',
  email: 'adminasfor@gmail.com', 
  password: 'AdminAsfor@159357',
  role: 'admin',
  verified:true,
  active: true,
  country: 'TN',
  phone: '21612345618',
  dob: new Date('1990-01-01'),
};

async function seedAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.mongoUri);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminData.email });
    if (existingAdmin) {
      console.log('Admin user already exists');
      return;
    }

    // Create admin user
    const admin = await User.create(adminData);
    console.log('Admin user created successfully:', {
      id: admin._id,
      email: admin.email,
      role: admin.role,
    });

  } catch (error) {
    console.error('Error seeding admin:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the seed function
seedAdmin(); 