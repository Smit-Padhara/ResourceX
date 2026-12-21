const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');

const app = express();
app.set('trust proxy', 1);

const allowedOrigins = [
  'https://resourcex.freedev.app',
  'http://resourcex.freedev.app',
  'http://localhost:3000',
  'http://localhost:5000',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // allow requests with no origin (like mobile apps, curl, or same-origin)
    if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.freedev.app') || origin.includes('localhost') || origin.includes('127.0.0.1')) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true
}));
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use(morgan('dev'));
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// Root Health Check Route
app.get('/', (req, res) => {
  res.json({
    message: 'ResourceX Industrial Resource & Machinery Marketplace API is active',
    version: '2.0.0',
    status: 'Healthy',
    timestamp: new Date().toISOString()
  });
});

// Ensure MongoDB connection is established before handling API requests (serverless-safe)
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/listings', require('./routes/listings'));
app.use('/api/marketplace', require('./routes/marketplace'));
app.use('/api/auctions', require('./routes/auctions'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/recommendations', require('./routes/recommendations'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/complaints', require('./routes/complaints'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/gst', require('./routes/gst'));

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[API Error]:', err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    console.log('[DB] MongoDB Atlas ready for persistence.');
    app.listen(PORT, () => {
      console.log(`[Server] ResourceX API server running on http://localhost:${PORT}`);
      if (process.env.APP_DOMAIN) {
        console.log(`[Server] Configured for public domain: https://${process.env.APP_DOMAIN}`);
      }
    });
  } catch (error) {
    console.error('[Server] Startup aborted because MongoDB Atlas is unavailable.');
    process.exit(1);
  }
};

if (require.main === module && !process.env.VERCEL) {
  startServer();
}

module.exports = app;
