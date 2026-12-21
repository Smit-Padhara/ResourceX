/**
 * Comprehensive Verification Test Suite:
 * ResourceX Security Questions Authentication & Password Recovery System
 */

const path = require('path');
const http = require('http');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
process.env.NODE_ENV = 'test'; // Ensure rate limits don't block tests

const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const connectDB = require('../config/db');
const User = require('../models/User');
const authRoutes = require('../routes/auth');

let server;
let app;
let baseUrl;

const makeRequest = (method, endpoint, body = null, headers = {}) => {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint, baseUrl);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('\n===============================================================');
  console.log('  🧪 ResourceX Security Questions Verification Test Suite       ');
  console.log('===============================================================\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition, testName, extra = '') => {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName} ${extra}`);
      failed++;
    }
  };

  try {
    await connectDB();

    app = express();
    app.use(express.json());
    app.use('/api/auth', authRoutes);

    server = http.createServer(app);
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', resolve);
    });

    const port = server.address().port;
    baseUrl = `http://127.0.0.1:${port}`;
    console.log(`[Test Server] Running at ${baseUrl}\n`);

    const timestamp = Date.now();
    const testUserEmail = `sec_user_${timestamp}@example.com`;
    const initialPassword = 'Password123!';
    const updatedPassword = 'NewSecretPassword456!';

    // -------------------------------------------------------------
    // Test 1: Public Catalog of Security Questions
    // -------------------------------------------------------------
    const catalogRes = await makeRequest('GET', '/api/auth/security-questions/catalog');
    assert(
      catalogRes.status === 200 && Array.isArray(catalogRes.data.questions) && catalogRes.data.questions.length >= 7,
      'Test 1: Catalog endpoint returns predefined list of at least 7 questions'
    );

    // -------------------------------------------------------------
    // Test 2: Registration Validation - Reject missing security questions
    // -------------------------------------------------------------
    const regNoQuestionsRes = await makeRequest('POST', '/api/auth/register', {
      name: 'No Questions User',
      email: `no_q_${timestamp}@example.com`,
      password: initialPassword
    });
    assert(
      regNoQuestionsRes.status === 400 && regNoQuestionsRes.data.message.includes('Security Questions Required'),
      'Test 2: Registration rejected when security questions are omitted'
    );

    // -------------------------------------------------------------
    // Test 3: Registration Validation - Reject duplicate questions
    // -------------------------------------------------------------
    const regDuplicateRes = await makeRequest('POST', '/api/auth/register', {
      name: 'Duplicate Questions User',
      email: `dup_q_${timestamp}@example.com`,
      password: initialPassword,
      securityQuestions: [
        { questionId: 'school_name', answer: 'Greenwood' },
        { questionId: 'school_name', answer: 'High School' },
        { questionId: 'birth_city', answer: 'Ahmedabad' }
      ]
    });
    assert(
      regDuplicateRes.status === 400 && regDuplicateRes.data.message.includes('Duplicate question'),
      'Test 3: Registration rejected when duplicate questions are selected'
    );

    // -------------------------------------------------------------
    // Test 4: Registration Validation - Reject empty / too short answers
    // -------------------------------------------------------------
    const regShortAnsRes = await makeRequest('POST', '/api/auth/register', {
      name: 'Short Answer User',
      email: `short_ans_${timestamp}@example.com`,
      password: initialPassword,
      securityQuestions: [
        { questionId: 'school_name', answer: 'G' },
        { questionId: 'childhood_friend', answer: 'Rahul' },
        { questionId: 'birth_city', answer: 'Ahmedabad' }
      ]
    });
    assert(
      regShortAnsRes.status === 400 && regShortAnsRes.data.message.includes('must be at least 2 characters'),
      'Test 4: Registration rejected when an answer is less than 2 characters'
    );

    // -------------------------------------------------------------
    // Test 5: Successful Registration with 3 distinct Security Questions
    // -------------------------------------------------------------
    const regSuccessRes = await makeRequest('POST', '/api/auth/register', {
      name: 'Unified Security User',
      email: testUserEmail,
      organization: 'Green Horizons Corp',
      gstin: '24AAACG1234A1Z5',
      contactPhone: '+91 98765 43210',
      password: initialPassword,
      confirmPassword: initialPassword,
      securityQuestions: [
        { questionId: 'school_name', answer: '  St. Xavier High School  ' },
        { questionId: 'childhood_friend', answer: 'Aarav Patel' },
        { questionId: 'birth_city', answer: 'Ahmedabad' }
      ]
    });
    assert(
      regSuccessRes.status === 201 && regSuccessRes.data.success && regSuccessRes.data.token,
      'Test 5: Unified user successfully registered with 3 security questions'
    );

    // -------------------------------------------------------------
    // Test 6: Verify MongoDB Storage - Hashed answers, no plaintext, select: false
    // -------------------------------------------------------------
    const queriedUser = await User.findOne({ email: testUserEmail }).select('+securityQuestions.answerHash');
    const hasPlaintext = queriedUser.securityQuestions.some(
      q => q.answerHash === 'St. Xavier High School' || q.answerHash === 'Aarav Patel'
    );
    const allBcryptHashed = queriedUser.securityQuestions.every(
      q => q.answerHash && (q.answerHash.startsWith('$2a$') || q.answerHash.startsWith('$2b$'))
    );
    assert(
      !hasPlaintext && allBcryptHashed && queriedUser.securityQuestions.length === 3,
      'Test 6: Security answers are properly normalized, bcrypt-hashed, and never stored as plaintext in MongoDB'
    );

    // Normal query without explicit select should NOT return answerHash
    const normalQueriedUser = await User.findOne({ email: testUserEmail });
    const answerHashLeaked = normalQueriedUser.securityQuestions.some(q => Boolean(q.answerHash));
    assert(
      !answerHashLeaked,
      'Test 7: answerHash is protected by select: false and never returned in standard queries'
    );

    // -------------------------------------------------------------
    // Test 8: Get Security Questions - Registered User
    // -------------------------------------------------------------
    const getQuestionsRes = await makeRequest('POST', '/api/auth/security-questions', {
      email: testUserEmail
    });
    assert(
      getQuestionsRes.status === 200 &&
      getQuestionsRes.data.questions.length === 3 &&
      getQuestionsRes.data.questions[0].questionId === 'school_name' &&
      !getQuestionsRes.data.questions[0].answerHash,
      'Test 8: Requesting security questions for registered user returns 3 questions with zero hash leakage'
    );

    // -------------------------------------------------------------
    // Test 9: Account Enumeration Resistance - Non-existent email
    // -------------------------------------------------------------
    const nonExistentEmail = `ghost_user_${timestamp}@nonexistent.com`;
    const nonExistentRes = await makeRequest('POST', '/api/auth/security-questions', {
      email: nonExistentEmail
    });
    assert(
      nonExistentRes.status === 200 &&
      nonExistentRes.data.success &&
      nonExistentRes.data.questions.length === 3,
      'Test 9: Account enumeration defense returns fallback questions for non-existent email'
    );

    // -------------------------------------------------------------
    // Test 10: Admin Protection - Admin cannot be recovered via public security questions
    // -------------------------------------------------------------
    const adminRes = await makeRequest('POST', '/api/auth/security-questions', {
      email: 'admin@wastexchange.com'
    });
    // Should return fallback questions, but verify answers will always reject recovery for admin
    const adminVerifyRes = await makeRequest('POST', '/api/auth/verify-security-answers', {
      email: 'admin@wastexchange.com',
      answers: [
        { questionId: 'school_name', answer: 'greenwood high' },
        { questionId: 'childhood_friend', answer: 'rahul' },
        { questionId: 'birth_city', answer: 'ahmedabad' }
      ]
    });
    assert(
      adminVerifyRes.status === 400 && !adminVerifyRes.data.resetToken,
      'Test 10: Admin accounts are protected and cannot be reset via public security question recovery',
      `Got status: ${adminVerifyRes.status}, body: ${JSON.stringify(adminVerifyRes.data)}`
    );

    // -------------------------------------------------------------
    // Test 11: Verify Answers - Reject incorrect answers & decrement attempts
    // -------------------------------------------------------------
    const wrongAnswersRes = await makeRequest('POST', '/api/auth/verify-security-answers', {
      email: testUserEmail,
      answers: [
        { questionId: 'school_name', answer: 'Wrong School' },
        { questionId: 'childhood_friend', answer: 'Wrong Friend' },
        { questionId: 'birth_city', answer: 'Wrong City' }
      ]
    });
    assert(
      wrongAnswersRes.status === 400 && wrongAnswersRes.data.message.includes('incorrect'),
      'Test 11: Verification fails when answers do not match stored hashes'
    );

    // -------------------------------------------------------------
    // Test 12: Account Lockout after repeated failed attempts
    // -------------------------------------------------------------
    // Perform 4 more incorrect attempts to reach 5 total
    for (let i = 0; i < 4; i++) {
      await makeRequest('POST', '/api/auth/verify-security-answers', {
        email: testUserEmail,
        answers: [
          { questionId: 'school_name', answer: `Wrong ${i}` },
          { questionId: 'childhood_friend', answer: `Wrong ${i}` },
          { questionId: 'birth_city', answer: `Wrong ${i}` }
        ]
      });
    }

    // Attempt 6 should be locked out with 429
    const lockoutRes = await makeRequest('POST', '/api/auth/verify-security-answers', {
      email: testUserEmail,
      answers: [
        { questionId: 'school_name', answer: 'st. xavier high school' },
        { questionId: 'childhood_friend', answer: 'aarav patel' },
        { questionId: 'birth_city', answer: 'ahmedabad' }
      ]
    });
    assert(
      lockoutRes.status === 429 && lockoutRes.data.message.includes('locked'),
      'Test 12: Account recovery is locked for 15 minutes after 5 consecutive failed attempts'
    );

    // Unlock user account for subsequent testing
    await User.updateOne(
      { email: testUserEmail },
      { $unset: { securityQuestionLockUntil: 1 }, $set: { securityQuestionAttempts: 0 } }
    );

    // -------------------------------------------------------------
    // Test 13: Case-insensitive & trimmed answer verification
    // -------------------------------------------------------------
    // Registered answers: '  St. Xavier High School  ', 'Aarav Patel', 'Ahmedabad'
    // Submit in lowercase with mixed spacing
    const verifySuccessRes = await makeRequest('POST', '/api/auth/verify-security-answers', {
      email: testUserEmail,
      answers: [
        { questionId: 'school_name', answer: 'st. xavier high school' },
        { questionId: 'childhood_friend', answer: '  AARAV PATEL  ' },
        { questionId: 'birth_city', answer: 'ahmedabad' }
      ]
    });
    const issuedResetToken = verifySuccessRes.data.resetToken;
    assert(
      verifySuccessRes.status === 200 &&
      Boolean(issuedResetToken) &&
      issuedResetToken.length === 64, // 32 random bytes in hex = 64 characters
      'Test 13: Answers verify correctly regardless of case/whitespace and issue a 32-byte (64 hex) reset token'
    );

    // Verify token hash is stored in database
    const userWithResetToken = await User.findOne({ email: testUserEmail }).select('+resetPasswordToken +resetPasswordExpire');
    const expectedHash = crypto.createHash('sha256').update(issuedResetToken).digest('hex');
    assert(
      userWithResetToken.resetPasswordToken === expectedHash &&
      userWithResetToken.resetPasswordExpire > Date.now(),
      'Test 14: Reset token is stored securely as SHA-256 hash with valid 15-minute expiration'
    );

    // -------------------------------------------------------------
    // Test 15: Reset Password Validation - Reject short password or mismatch
    // -------------------------------------------------------------
    const shortPwdRes = await makeRequest('POST', '/api/auth/reset-password', {
      resetToken: issuedResetToken,
      newPassword: '123',
      confirmPassword: '123'
    });
    assert(
      shortPwdRes.status === 400 && shortPwdRes.data.message.includes('at least 6 characters'),
      'Test 15: Password reset rejects passwords shorter than 6 characters'
    );

    const mismatchPwdRes = await makeRequest('POST', '/api/auth/reset-password', {
      resetToken: issuedResetToken,
      newPassword: 'PasswordOne123',
      confirmPassword: 'PasswordTwo456'
    });
    assert(
      mismatchPwdRes.status === 400 && mismatchPwdRes.data.message.includes('do not match'),
      'Test 16: Password reset rejects non-matching confirm password'
    );

    // -------------------------------------------------------------
    // Test 17: Successful Password Reset
    // -------------------------------------------------------------
    const resetSuccessRes = await makeRequest('POST', '/api/auth/reset-password', {
      resetToken: issuedResetToken,
      newPassword: updatedPassword,
      confirmPassword: updatedPassword
    });
    assert(
      resetSuccessRes.status === 200 && resetSuccessRes.data.success,
      'Test 17: Password successfully updated in database using valid reset authorization token'
    );

    // -------------------------------------------------------------
    // Test 18: Single-Use Token Invalidation
    // -------------------------------------------------------------
    const replayRes = await makeRequest('POST', '/api/auth/reset-password', {
      resetToken: issuedResetToken,
      newPassword: 'AnotherPassword789!',
      confirmPassword: 'AnotherPassword789!'
    });
    assert(
      replayRes.status === 400 && replayRes.data.message.includes('Invalid or expired'),
      'Test 18: Single-use guarantee: Reusing a consumed reset token is strictly rejected'
    );

    // -------------------------------------------------------------
    // Test 19: Login with Old vs New Password
    // -------------------------------------------------------------
    const oldLoginRes = await makeRequest('POST', '/api/auth/login', {
      email: testUserEmail,
      password: initialPassword
    });
    assert(
      oldLoginRes.status === 401,
      'Test 19: Login with old password is now rejected'
    );

    const newLoginRes = await makeRequest('POST', '/api/auth/login', {
      email: testUserEmail,
      password: updatedPassword
    });
    assert(
      newLoginRes.status === 200 && newLoginRes.data.success && newLoginRes.data.token,
      'Test 20: Login with new password succeeds and returns fresh authentication token'
    );

    // -------------------------------------------------------------
    // Test 21: Existing Seed Demo User (seller@wastexchange.com) Recovery
    // -------------------------------------------------------------
    const sellerQuestionsRes = await makeRequest('POST', '/api/auth/security-questions', {
      email: 'seller@wastexchange.com'
    });
    const sellerVerifyRes = await makeRequest('POST', '/api/auth/verify-security-answers', {
      email: 'seller@wastexchange.com',
      answers: [
        { questionId: 'school_name', answer: 'greenwood high' },
        { questionId: 'childhood_friend', answer: 'rahul' },
        { questionId: 'birth_city', answer: 'ahmedabad' }
      ]
    });
    assert(
      sellerQuestionsRes.status === 200 &&
      sellerVerifyRes.status === 200 &&
      Boolean(sellerVerifyRes.data.resetToken),
      'Test 21: Seed/migrated demo user (seller@wastexchange.com) successfully completes security question recovery'
    );

    console.log('\n===============================================================');
    console.log(` 🏁 TEST RUN COMPLETE: ${passed} PASSED | ${failed} FAILED`);
    console.log('===============================================================\n');

    // Clean up test user
    await User.deleteOne({ email: testUserEmail });

    server.close();
    process.exit(failed === 0 ? 0 : 1);
  } catch (error) {
    console.error('Test execution error:', error);
    if (server) server.close();
    process.exit(1);
  }
};

runTests();
