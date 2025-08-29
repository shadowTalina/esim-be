import mongoose from 'mongoose';
import { User } from '../models/User';
import { config } from '../config';

const adminData = {
  name: 'Admin User',
  email: 'admin@example.com', 
  password: 'Admin@123',
  role: 'admin' as const,
  active: true,
  operator: 'Orange',
  country: 'TN',
  phone: '21612345678',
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