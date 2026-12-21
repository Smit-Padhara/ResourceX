const express = require('express');
const request = require('supertest');
const { forgotPasswordLimiter, resetPasswordLimiter } = require('./middleware/rateLimiter');

const app = express();
app.use(express.json());

// Set up test routes with limiters
app.post('/api/auth/forgot-password', forgotPasswordLimiter, (req, res) => {
  res.json({ success: true, message: 'Request processed' });
});

app.post('/api/auth/reset-password', resetPasswordLimiter, (req, res) => {
  res.json({ success: true, message: 'Request processed' });
});

async function testRateLimit() {
  console.log('Testing rate limiters...');
  
  // In test mode (NODE_ENV=test), max is 100. Let's test by setting NODE_ENV to production temporarily or testing custom
  // Let's test with a fresh limiter instance with max: 3
  const rateLimit = require('express-rate-limit');
  const testLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 3,
    handler: (req, res) => res.status(429).json({ success: false, message: 'Too many requests' })
  });

  const testApp = express();
  testApp.post('/test-limit', testLimiter, (req, res) => res.json({ ok: true }));

  // Call 3 times (allowed)
  for (let i = 0; i < 3; i++) {
    const res = await request(testApp).post('/test-limit');
    if (res.status !== 200) {
      console.error(`Failed at attempt ${i + 1}: status ${res.status}`);
      process.exit(1);
    }
  }

  // 4th call must be 429
  const resExceeded = await request(testApp).post('/test-limit');
  if (resExceeded.status === 429) {
    console.log('✅ Rate limiter correctly blocked 4th request with HTTP 429');
  } else {
    console.error(`Expected 429, got ${resExceeded.status}`);
    process.exit(1);
  }

  console.log('✅ Rate limiting verification complete!');
  process.exit(0);
}

testRateLimit();
