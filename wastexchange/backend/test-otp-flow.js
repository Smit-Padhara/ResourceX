const express = require('express');
const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
require('dotenv').config();

process.env.NODE_ENV = 'test';

const connectDB = require('./config/db');
const User = require('./models/User');
const authRoutes = require('./routes/auth');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

async function runOtpTests() {
  console.log('--- Testing OTP Verification & Password Reset Flow ---');

  await connectDB();
  const testEmail = 'otp-test-user@resourcex.market';
  const initialPassword = 'InitialPass123!';
  const updatedPassword = 'NewSecretOtpPass456!';

  await User.deleteOne({ email: testEmail });

  const hashedInitial = await bcrypt.hash(initialPassword, 10);
  await User.create({
    name: 'OTP Tester',
    email: testEmail,
    password: hashedInitial,
    organization: 'ResourceX OTP QA',
    gstin: '24AAACG1234A1Z5',
    role: 'Industry',
    isVerified: true
  });

  // 1. Request OTP
  const resForgot = await request(app)
    .post('/api/auth/forgot-password')
    .send({ email: testEmail });
  console.log('1. Request OTP response:', resForgot.status, resForgot.body.success);

  const userInDb = await User.findOne({ email: testEmail }).select('+resetPasswordOtp +resetPasswordExpire');
  console.log('2. Hashed OTP in DB (SHA-256):', userInDb.resetPasswordOtp);
  if (!userInDb.resetPasswordOtp || userInDb.resetPasswordOtp.length !== 64) {
    console.error('❌ OTP was not hashed as 64-char SHA-256!');
    process.exit(1);
  }

  // Create a known OTP for test verification
  const testOtp = '654321';
  userInDb.resetPasswordOtp = crypto.createHash('sha256').update(testOtp).digest('hex');
  userInDb.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
  await userInDb.save();

  // 3. Verify OTP with wrong code
  const resWrongOtp = await request(app)
    .post('/api/auth/verify-otp')
    .send({ email: testEmail, otp: '111111' });
  console.log('3. Wrong OTP response:', resWrongOtp.status, resWrongOtp.body.message);
  if (resWrongOtp.status !== 400) {
    console.error('❌ Expected 400 for wrong OTP');
    process.exit(1);
  }

  // 4. Verify OTP with correct code
  const resValidOtp = await request(app)
    .post('/api/auth/verify-otp')
    .send({ email: testEmail, otp: testOtp });
  console.log('4. Correct OTP response:', resValidOtp.status, resValidOtp.body.message);
  if (resValidOtp.status !== 200) {
    console.error('❌ Expected 200 for correct OTP');
    process.exit(1);
  }

  // 5. Reset password with OTP and mismatched passwords
  const resMismatch = await request(app)
    .post('/api/auth/reset-password')
    .send({
      email: testEmail,
      otp: testOtp,
      newPassword: updatedPassword,
      confirmPassword: 'MismatchPassword!'
    });
  console.log('5. Password mismatch response:', resMismatch.status, resMismatch.body.message);
  if (resMismatch.status !== 400) {
    console.error('❌ Expected 400 for mismatch');
    process.exit(1);
  }

  // 6. Reset password with correct OTP and matching passwords
  const resReset = await request(app)
    .post('/api/auth/reset-password')
    .send({
      email: testEmail,
      otp: testOtp,
      newPassword: updatedPassword,
      confirmPassword: updatedPassword
    });
  console.log('6. Reset with OTP response:', resReset.status, resReset.body.message);
  if (resReset.status !== 200) {
    console.error('❌ Expected 200 for successful reset');
    process.exit(1);
  }

  // 7. Verify OTP cannot be reused
  const resReuse = await request(app)
    .post('/api/auth/reset-password')
    .send({
      email: testEmail,
      otp: testOtp,
      newPassword: 'AnotherPassword!',
      confirmPassword: 'AnotherPassword!'
    });
  console.log('7. OTP Reuse rejection response:', resReuse.status, resReuse.body.message);
  if (resReuse.status !== 400) {
    console.error('❌ Expected 400 for OTP reuse');
    process.exit(1);
  }

  // 8. Verify login with updated password
  const resLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: testEmail, password: updatedPassword });
  console.log('8. Login with new password response:', resLogin.status, resLogin.body.success);
  if (resLogin.status !== 200) {
    console.error('❌ Expected 200 for login with new password');
    process.exit(1);
  }

  // 9. Verify old password no longer works
  const resOldLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: testEmail, password: initialPassword });
  console.log('9. Login with old password response:', resOldLogin.status);
  if (resOldLogin.status !== 401) {
    console.error('❌ Expected 401 for old password');
    process.exit(1);
  }

  // Cleanup
  await User.deleteOne({ email: testEmail });
  console.log('\n✅ All OTP Verification and Password Reset tests passed successfully!');
  process.exit(0);
}

runOtpTests().catch(err => {
  console.error(err);
  process.exit(1);
});
