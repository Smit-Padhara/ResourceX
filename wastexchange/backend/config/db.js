const dns = require('dns');
if (!process.env.VERCEL) {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  } catch (dnsErr) {
    console.warn('[DB] Could not set custom DNS servers:', dnsErr.message);
  }
}

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const User = require('../models/User');
const WasteListing = require('../models/WasteListing');
const AuctionListing = require('../models/AuctionListing');
const Order = require('../models/Order');
const Complaint = require('../models/Complaint');
const { demoUsers, demoWasteListings, demoAuctions, demoOrders, demoComplaints } = require('../utils/seedData');

let mongoMemoryServer = null;
let cachedConnPromise = null;
let hasSeeded = false;

const seedIfEmpty = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('[DB] Seeding initial demo users...');
      await User.insertMany(demoUsers);
    }

    const listingCount = await WasteListing.countDocuments();
    if (listingCount < demoWasteListings.length) {
      console.log(`[DB] Seeding comprehensive waste listings (${demoWasteListings.length} items across 13 categories)...`);
      await WasteListing.deleteMany({});
      await WasteListing.insertMany(demoWasteListings);
      console.log(`✅ [DB] Successfully populated ${demoWasteListings.length} high-quality waste listings across all 13 categories!`);
    } else {
      console.log(`[DB] Database active with ${userCount} users and ${listingCount} waste listings.`);
    }

    const auctionCount = await AuctionListing.countDocuments();
    if (auctionCount === 0) {
      await AuctionListing.insertMany(demoAuctions);
    }

    const orderCount = await Order.countDocuments();
    if (orderCount === 0) {
      await Order.insertMany(demoOrders);
    }

    const complaintCount = await Complaint.countDocuments();
    if (complaintCount === 0) {
      console.log('[DB] Seeding initial demo complaints & dispute records...');
      await Complaint.insertMany(demoComplaints);
    }
  } catch (err) {
    console.error('[DB] Auto-seeding error:', err.message);
  }
};

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (cachedConnPromise) {
    return cachedConnPromise;
  }

  cachedConnPromise = (async () => {
    const connStr = process.env.MONGO_URI || process.env.MONGODB_URI;

    if (connStr) {
      // 1. Try standard connection string
      try {
        console.log('[DB] Connecting to MongoDB Atlas...');
        const conn = await mongoose.connect(connStr, {
          serverSelectionTimeoutMS: 5000
        });
        console.log(`✅ [DB] MongoDB Atlas Connected: ${conn.connection.host}`);
        if (!hasSeeded) {
          hasSeeded = true;
          await seedIfEmpty();
        }
        return conn;
      } catch (error) {
        console.warn(`⚠️ [DB] Standard MongoDB Atlas connection failed (${error.message}).`);

        // 2. Fallback: Try direct non-SRV replica set connection string if SRV failed
        if (connStr.includes('cluster0.nbezkf6.mongodb.net')) {
          try {
            const directUri = 'mongodb://mdidrishmalek_db_user:EFiuxuvYfiJXD939@cluster0-shard-00-00.nbezkf6.mongodb.net:27017,cluster0-shard-00-01.nbezkf6.mongodb.net:27017,cluster0-shard-00-02.nbezkf6.mongodb.net:27017/wastexchange?ssl=true&authSource=admin&retryWrites=true&w=majority';
            console.log('[DB] Attempting direct replica set connection to Atlas...');
            const conn = await mongoose.connect(directUri, {
              serverSelectionTimeoutMS: 5000
            });
            console.log(`✅ [DB] Direct MongoDB Atlas Connected: ${conn.connection.host}`);
            if (!hasSeeded) {
              hasSeeded = true;
              await seedIfEmpty();
            }
            return conn;
          } catch (directErr) {
            console.warn(`⚠️ [DB] Direct MongoDB Atlas connection failed (${directErr.message}).`);
          }
        }
        if (process.env.VERCEL) {
          throw error;
        }
        console.warn('⚠️ [DB] Falling back to Local Database...');
      }
    } else {
      if (process.env.VERCEL) {
        throw new Error('MONGO_URI or MONGODB_URI environment variable is required on Vercel.');
      }
      console.log('[DB] No MONGO_URI specified. Starting Local Database...');
    }

    // Fallback to Persistent Local MongoDB instance
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const dbDir = path.join(__dirname, '../database/mongo_data');
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
      }

      try {
        mongoMemoryServer = await MongoMemoryServer.create({
          instance: {
            dbPath: dbDir,
            storageEngine: 'wiredTiger'
          }
        });
      } catch (e) {
        console.warn('[DB] Persistent dbPath locked or unavailable, starting standard Memory Instance:', e.message);
        mongoMemoryServer = await MongoMemoryServer.create();
      }

      const uri = mongoMemoryServer.getUri();
      console.log(`[DB] Local MongoDB server ready at: ${uri}`);

      const conn = await mongoose.connect(uri);
      console.log('[DB] Local MongoDB Connected successfully!');

      if (!hasSeeded) {
        hasSeeded = true;
        await seedIfEmpty();
      }
      return conn;
    } catch (memErr) {
      console.error(`❌ [DB] Local MongoDB setup failed: ${memErr.message}`);
      throw memErr;
    }
  })();

  try {
    return await cachedConnPromise;
  } catch (err) {
    cachedConnPromise = null;
    throw err;
  }
};

module.exports = connectDB;


