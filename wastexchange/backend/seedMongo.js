const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');
const WasteListing = require('./models/WasteListing');
const AuctionListing = require('./models/AuctionListing');
const Order = require('./models/Order');
const { demoUsers, demoWasteListings, demoAuctions, demoOrders } = require('./utils/seedData');

const seedMongoDB = async () => {
  try {
    const connStr = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!connStr) {
      throw new Error('MongoDB connection string is required. Set MONGO_URI or MONGODB_URI in backend/.env.');
    }
    console.log('\nConnecting to MongoDB Atlas...');
    
    await mongoose.connect(connStr);
    console.log('✅ MongoDB Connected Successfully!');

    // Clear existing data
    await User.deleteMany({});
    await WasteListing.deleteMany({});
    await AuctionListing.deleteMany({});
    await Order.deleteMany({});

    console.log('Cleaning old database records...');

    // Insert Seed Collections
    await User.insertMany(demoUsers);
    console.log(`✅ Seeded ${demoUsers.length} Users into 'users' collection`);

    await WasteListing.insertMany(demoWasteListings);
    console.log(`✅ Seeded ${demoWasteListings.length} Waste Listings into 'wastelistings' collection`);

    await AuctionListing.insertMany(demoAuctions);
    console.log(`✅ Seeded ${demoAuctions.length} Machinery Auctions into 'auctionlistings' collection`);

    await Order.insertMany(demoOrders);
    console.log(`✅ Seeded ${demoOrders.length} Orders into 'orders' collection`);

    console.log('\n========================================================');
    console.log(' 🎉 REAL MONGODB DATABASE POPULATED SUCCESSFULLY!       ');
    console.log(' Seed data is now stored in your configured Atlas cluster.');
    console.log('========================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB Seed Error:', error.message);
    process.exit(1);
  }
};

seedMongoDB();
