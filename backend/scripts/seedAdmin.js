const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../src/models/User');

// Force mapping onto explicit environment
dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/certificate_dapp');
    console.log("Connected to MongoDB for local seeding execution.");

    const adminExists = await User.findOne({ email: 'admin@dapp.com' });
    if (adminExists) {
      console.log("Config explicit Admin profile successfully already maps to Mongo natively.");
      process.exit();
    }

    // Seed configuration
    await User.create({
      name: 'Super Admin',
      email: 'admin@dapp.com', // Replace mapping explicitly for production setup
      password: 'password123',
      role: 'admin',
      walletAddress: process.env.PUBLIC_WALLET || '0xAdminDummyAddress'
    });

    console.log("Admin account map committed successfully. Run Node natively!");
    process.exit();
  } catch (error) {
    console.error("DB Config mapping failed:", error);
    process.exit(1);
  }
};

// Fire trigger directly
seedAdmin();
