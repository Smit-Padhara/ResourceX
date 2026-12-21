/**
 * Comprehensive Automated Test Suite for ResourceX Password Reset Flow
 * Tests:
 * 1. Input validation for /forgot-password
 * 2. Unknown email (anti-enumeration generic message check)
 * 3. Registered email reset link generation & SHA-256 token hashing in DB
 * 4. 15-minute token expiry verification
 * 5. Password mismatch validation
 * 6. Short password validation (< 6 chars)
 * 7. Invalid token rejection
 * 8. Expired token rejection
 * 9. Valid password reset & bcrypt hash update
 * 10. Single-use token invalidation (token reuse rejection)
 * 11. Invalidation of previous JWT sessions via passwordChangedAt
 * 12. Successful authentication with updated password
 */

const express = require('express');
const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
require('dotenv').config();

process.env.NODE_ENV = 'test';

const connectDB = require('./config/db');
const User = require('./models/User');
const authRoutes = require('./routes/auth');
const { protect, JWT_SECRET } = require('./middleware/auth');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.get('/api/protected-test', protect, (req, res) => {
  res.json({ success: true, user: req.user });
});

async function runTests() {
  console.log('====================================================');
  console.log('🧪 Starting ResourceX Auth & Password Reset Test Suite');
  console.log('====================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, testName, details = '') {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(`✅ [PASS] ${testName}`);
    } else {
      console.error(`❌ [FAIL] ${testName}`);
      if (details) console.error(`   Details: ${details}`);
    }
  }

  try {
    await connectDB();
    console.log('[Test DB] Database connected.\n');

    const testEmail = 'reset-test-user@resourcex.market';
    const initialPassword = 'InitialPassword123!';
    const updatedPassword = 'NewSecretPassword456!';

    // Clean up test user if existing
    await User.deleteOne({ email: testEmail });

    // Create test user
    const hashedInitial = await bcrypt.hash(initialPassword, 10);
    const testUser = await User.create({
      name: 'Reset Test Worker',
      email: testEmail,
      password: hashedInitial,
      organization: 'ResourceX QA Facilities',
      gstin: '24AAACG1234A1Z5',
      role: 'Industry',
      isVerified: true
    });

    console.log(`[Setup] Created test user: ${testEmail}\n`);

    // ----------------------------------------------------
    // Test 1: Input Validation for forgot-password
    // ----------------------------------------------------
    const resEmptyEmail = await request(app)
      .post('/api/auth/forgot-password')
      .send({});
    assert(resEmptyEmail.status === 400 && resEmptyEmail.body.success === false,
      'Test 1: Rejects missing email with 400 Bad Request');

    const resInvalidEmail = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'not-an-email-address' });
    assert(resInvalidEmail.status === 400 && resInvalidEmail.body.success === false,
      'Test 2: Rejects malformed email with 400 Bad Request');

    // ----------------------------------------------------
    // Test 2: Unknown Email (Anti-Enumeration Protection)
    // ----------------------------------------------------
    const unknownEmail = 'doesnotexist987654321@example.com';
    const resUnknown = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: unknownEmail });
    assert(
      resUnknown.status === 200 &&
      resUnknown.body.success === true &&
      typeof resUnknown.body.message === 'string',
      'Test 3: Returns 200 generic success for unknown email (Anti-Enumeration)');

    // ----------------------------------------------------
    // Test 3: Registered Email Reset Request
    // ----------------------------------------------------
    const resKnown = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: testEmail });
    assert(
      resKnown.status === 200 &&
      resKnown.body.success === true &&
      resKnown.body.message === resUnknown.body.message,
      'Test 4: Registered email returns EXACT same generic message as unknown email');

    // Verify token stored in DB is hashed and has 15-min expiry
    const userInDb = await User.findOne({ email: testEmail }).select('+resetPasswordToken +resetPasswordExpire');
    assert(
      userInDb.resetPasswordToken && userInDb.resetPasswordToken.length === 64,
      'Test 5: Reset token in database is a 64-char SHA-256 hash (never plaintext)');

    const now = Date.now();
    const expiryTime = new Date(userInDb.resetPasswordExpire).getTime();
    const minutesLeft = (expiryTime - now) / (60 * 1000);
    assert(
      minutesLeft > 13.9 && minutesLeft <= 15.1,
      `Test 6: Reset token expires in ~15 minutes (Actual: ${minutesLeft.toFixed(1)} mins)`);

    // Let's create a known raw token and put its SHA-256 hash in DB for reset testing
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedRawToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    userInDb.resetPasswordToken = hashedRawToken;
    userInDb.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
    await userInDb.save();

    // ----------------------------------------------------
    // Test 4: Password Mismatch Validation
    // ----------------------------------------------------
    const resMismatch = await request(app)
      .post('/api/auth/reset-password')
      .send({
        token: rawToken,
        newPassword: updatedPassword,
        confirmPassword: 'DifferentPassword789!'
      });
    assert(
      resMismatch.status === 400 &&
      resMismatch.body.success === false &&
      resMismatch.body.message.toLowerCase().includes('match'),
      'Test 7: Rejects mismatched passwords with 400 Bad Request');

    // ----------------------------------------------------
    // Test 5: Short Password Validation (< 6 chars)
    // ----------------------------------------------------
    const resShort = await request(app)
      .post('/api/auth/reset-password')
      .send({
        token: rawToken,
        newPassword: '123',
        confirmPassword: '123'
      });
    assert(
      resShort.status === 400 &&
      resShort.body.success === false &&
      resShort.body.message.toLowerCase().includes('6 characters'),
      'Test 8: Rejects passwords shorter than 6 characters');

    // ----------------------------------------------------
    // Test 6: Invalid Token Rejection
    // ----------------------------------------------------
    const resInvalidToken = await request(app)
      .post('/api/auth/reset-password')
      .send({
        token: 'this-is-a-completely-invalid-token-string',
        newPassword: updatedPassword,
        confirmPassword: updatedPassword
      });
    assert(
      resInvalidToken.status === 400 &&
      resInvalidToken.body.success === false &&
      resInvalidToken.body.message.toLowerCase().includes('invalid'),
      'Test 9: Rejects non-existent / invalid token with 400 Bad Request');

    // ----------------------------------------------------
    // Test 7: Expired Token Rejection
    // ----------------------------------------------------
    userInDb.resetPasswordExpire = new Date(Date.now() - 5 * 60 * 1000); // 5 mins in the past
    await userInDb.save();

    const resExpired = await request(app)
      .post('/api/auth/reset-password')
      .send({
        token: rawToken,
        newPassword: updatedPassword,
        confirmPassword: updatedPassword
      });
    assert(
      resExpired.status === 400 &&
      resExpired.body.success === false &&
      (resExpired.body.message.toLowerCase().includes('expired') || resExpired.body.message.toLowerCase().includes('invalid')),
      'Test 10: Rejects expired token with 400 Bad Request');

    // ----------------------------------------------------
    // Test 8: Valid Password Reset
    // ----------------------------------------------------
    // Issue a prior JWT session token before resetting password
    const oldSessionToken = jwt.sign(
      { id: testUser._id.toString(), role: testUser.role, iat: Math.floor(Date.now() / 1000) - 60 },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    // Verify old session token initially works
    const resPreCheck = await request(app)
      .get('/api/protected-test')
      .set('Authorization', `Bearer ${oldSessionToken}`);
    assert(resPreCheck.status === 200, 'Test 11: Pre-reset active JWT session successfully accesses protected route');

    // Reset token with active 15 min window
    const validRawToken = crypto.randomBytes(32).toString('hex');
    const validHashedToken = crypto.createHash('sha256').update(validRawToken).digest('hex');
    userInDb.resetPasswordToken = validHashedToken;
    userInDb.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
    await userInDb.save();

    // Perform valid reset
    const resValidReset = await request(app)
      .post('/api/auth/reset-password')
      .send({
        token: validRawToken,
        newPassword: updatedPassword,
        confirmPassword: updatedPassword
      });
    assert(
      resValidReset.status === 200 &&
      resValidReset.body.success === true,
      'Test 12: Valid password reset request succeeds with 200 OK');

    // ----------------------------------------------------
    // Test 9: Verify DB State after Reset
    // ----------------------------------------------------
    const postResetUser = await User.findOne({ email: testEmail }).select('+password +resetPasswordToken +resetPasswordExpire');
    assert(
      postResetUser.resetPasswordToken === undefined || postResetUser.resetPasswordToken === null,
      'Test 13: Reset token is cleared from database after use');
    assert(
      postResetUser.resetPasswordExpire === undefined || postResetUser.resetPasswordExpire === null,
      'Test 14: Reset expiry is cleared from database after use');

    const isBcryptMatch = await bcrypt.compare(updatedPassword, postResetUser.password);
    assert(isBcryptMatch, 'Test 15: New password bcrypt hash verified successfully');

    // ----------------------------------------------------
    // Test 10: Token Reuse Rejection (Single-use enforcement)
    // ----------------------------------------------------
    const resReuse = await request(app)
      .post('/api/auth/reset-password')
      .send({
        token: validRawToken,
        newPassword: 'AnotherPassword999!',
        confirmPassword: 'AnotherPassword999!'
      });
    assert(
      resReuse.status === 400 &&
      resReuse.body.success === false,
      'Test 16: Token cannot be reused (Single-use strictly enforced)');

    // ----------------------------------------------------
    // Test 11: Invalidate Prior Sessions (passwordChangedAt)
    // ----------------------------------------------------
    const resOldSessionAfter = await request(app)
      .get('/api/protected-test')
      .set('Authorization', `Bearer ${oldSessionToken}`);
    assert(
      resOldSessionAfter.status === 401 &&
      resOldSessionAfter.body.message.toLowerCase().includes('changed'),
      'Test 17: Prior JWT sessions are invalidated after password reset');

    // ----------------------------------------------------
    // Test 12: Login with New Password
    // ----------------------------------------------------
    const resLoginNew = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: updatedPassword
      });
    assert(
      resLoginNew.status === 200 &&
      resLoginNew.body.success === true &&
      typeof resLoginNew.body.token === 'string',
      'Test 18: Successfully logged in using newly updated password');

    // Verify new token works on protected route
    const resNewSession = await request(app)
      .get('/api/protected-test')
      .set('Authorization', `Bearer ${resLoginNew.body.token}`);
    assert(resNewSession.status === 200, 'Test 19: Newly issued JWT session successfully accesses protected route');

    // ----------------------------------------------------
    // Test 13: Verify Old Password No Longer Works
    // ----------------------------------------------------
    const resLoginOld = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: initialPassword
      });
    assert(
      resLoginOld.status === 401 &&
      resLoginOld.body.success === false,
      'Test 20: Old password is permanently invalidated');

    // Cleanup
    await User.deleteOne({ email: testEmail });
    console.log('\n[Cleanup] Test user removed.');

    console.log('\n====================================================');
    console.log(`📊 Test Summary: ${passedTests}/${totalTests} Tests Passed (${((passedTests / totalTests) * 100).toFixed(0)}%)`);
    console.log('====================================================\n');

    if (passedTests === totalTests) {
      console.log('🎉 ALL TESTS PASSED SUCCESSFULLY!');
      process.exit(0);
    } else {
      console.error('⚠️ SOME TESTS FAILED.');
      process.exit(1);
    }

  } catch (err) {
    console.error('Fatal error during test run:', err);
    process.exit(1);
  }
}

runTests();
