const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const connectDB = require('../config/db');
const User = require('../models/User');
const WasteListing = require('../models/WasteListing');
const Order = require('../models/Order');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Create test client with node http/express
const express = require('express');
const cors = require('cors');

const buildTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', require('../routes/auth'));
  app.use('/api/listings', require('../routes/listings'));
  app.use('/api/marketplace', require('../routes/marketplace'));
  app.use('/api/auctions', require('../routes/auctions'));
  app.use('/api/orders', require('../routes/orders'));
  app.use('/api/admin', require('../routes/admin'));
  app.use('/api/complaints', require('../routes/complaints'));
  return app;
};

const runVerificationTests = async () => {
  console.log('================================================================');
  console.log('  ResourceX Unified Auth & RBAC Complete Verification Test Suite  ');
  console.log('================================================================\n');

  await connectDB();
  const request = require('supertest');
  const app = buildTestApp();

  let passed = 0;
  let failed = 0;

  const assert = (condition, title) => {
    if (condition) {
      console.log(` ✅ PASS: ${title}`);
      passed++;
    } else {
      console.error(` ❌ FAIL: ${title}`);
      failed++;
    }
  };

  try {
    const defaultTestSecurityQuestions = [
      { questionId: 'school_name', answer: 'Greenwood High' },
      { questionId: 'childhood_friend', answer: 'Rahul' },
      { questionId: 'birth_city', answer: 'Ahmedabad' }
    ];

    // -------------------------------------------------------------
    // Test 1: Public Registration assigns 'user' role automatically
    // -------------------------------------------------------------
    const testEmail1 = `unified_trader_${Date.now()}@example.com`;
    const regRes1 = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Trader Alpha',
        email: testEmail1,
        contactPhone: '+91 98765 00001',
        organization: 'Alpha Trading House',
        location: 'Surat, Gujarat',
        password: 'password123',
        confirmPassword: 'password123',
        securityQuestions: defaultTestSecurityQuestions
      });

    assert(regRes1.status === 201, 'User 1 registered successfully (HTTP 201)');
    assert(regRes1.body.user && regRes1.body.user.role === 'user', 'Newly registered user receives role="user"');
    const user1Token = regRes1.body.token;
    const user1Id = regRes1.body.user.id;

    // -------------------------------------------------------------
    // Test 2: Public Registration rejects attempt to assign 'admin' role
    // -------------------------------------------------------------
    const malAdminEmail = `fake_admin_${Date.now()}@example.com`;
    const regAdminRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Hacker Admin',
        email: malAdminEmail,
        password: 'password123',
        confirmPassword: 'password123',
        role: 'admin'
      });

    assert(regAdminRes.status === 403, 'Public registration blocks role="admin" assignment (HTTP 403 Forbidden)');

    // -------------------------------------------------------------
    // Test 3: Password Mismatch Validation
    // -------------------------------------------------------------
    const mismatchRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Mismatch User',
        email: `mismatch_${Date.now()}@example.com`,
        password: 'password123',
        confirmPassword: 'wrongpassword'
      });
    assert(mismatchRes.status === 400 && mismatchRes.body.message.includes('Passwords do not match'), 'Confirm password validation rejects mismatched passwords');

    // -------------------------------------------------------------
    // Test 4: Unified User Login
    // -------------------------------------------------------------
    const loginRes1 = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail1,
        password: 'password123'
      });

    assert(loginRes1.status === 200, 'User 1 can log in through unified User Login (HTTP 200)');
    assert(loginRes1.body.user.role === 'user', 'Logged-in user role is "user"');

    // -------------------------------------------------------------
    // Test 5: Existing Migrated Users Can Log In
    // -------------------------------------------------------------
    const sellerLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'seller@wastexchange.com',
        password: 'password123'
      });
    assert(sellerLogin.status === 200 && sellerLogin.body.user.role === 'user', 'Existing seller@wastexchange.com logs in with migrated role="user"');

    const buyerLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'buyer@wastexchange.com',
        password: 'password123'
      });
    assert(buyerLogin.status === 200 && buyerLogin.body.user.role === 'user', 'Existing buyer@wastexchange.com logs in with migrated role="user"');

    // -------------------------------------------------------------
    // Test 6: Admin Login via /api/auth/admin-login and /api/auth/login
    // -------------------------------------------------------------
    const adminLoginRes = await request(app)
      .post('/api/auth/admin-login')
      .send({
        email: 'admin@wastexchange.com',
        password: 'admin123'
      });
    assert(adminLoginRes.status === 200, 'Admin can log in through Admin Portal (HTTP 200)');
    assert((adminLoginRes.body.user.role || '').toLowerCase() === 'admin', 'Admin account role is "admin"');
    const adminToken = adminLoginRes.body.token;

    // Regular user rejected from Admin Portal
    const userAtAdminLogin = await request(app)
      .post('/api/auth/admin-login')
      .send({
        email: testEmail1,
        password: 'password123'
      });
    assert(userAtAdminLogin.status === 403, 'Regular user rejected from Admin Portal login (HTTP 403)');

    // -------------------------------------------------------------
    // Test 7: Regular User Cannot Access Admin Dashboard APIs
    // -------------------------------------------------------------
    const userAdminOverview = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${user1Token}`);
    assert(userAdminOverview.status === 403, 'Regular user cannot access Admin Overview API (HTTP 403 Forbidden)');

    const userAdminUsers = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${user1Token}`);
    assert(userAdminUsers.status === 403, 'Regular user cannot access Admin Users API (HTTP 403 Forbidden)');

    // Admin CAN access Admin Overview APIs
    const adminOverview = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    assert(adminOverview.status === 200, 'Admin successfully accesses Admin Overview API (HTTP 200)');

    // -------------------------------------------------------------
    // Test 8: Register User 2 for Cross-Trading (Buy/Sell with same account)
    // -------------------------------------------------------------
    const testEmail2 = `unified_trader_beta_${Date.now()}@example.com`;
    const regRes2 = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Trader Beta',
        email: testEmail2,
        contactPhone: '+91 98765 00002',
        organization: 'Beta Recyclers',
        location: 'Ahmedabad, Gujarat',
        password: 'password123',
        confirmPassword: 'password123',
        securityQuestions: defaultTestSecurityQuestions
      });
    const user2Token = regRes2.body.token;
    const user2Id = regRes2.body.user.id;

    // -------------------------------------------------------------
    // Test 9: Selling - User 1 Creates a Waste Listing
    // -------------------------------------------------------------
    const createListingRes1 = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        title: 'High-Purity Aluminium Wire Scrap Batch A',
        wasteType: 'Metals',
        quantity: 500,
        unit: 'kg',
        description: 'Clean insulated aluminum conductors from plant upgrade',
        askingPrice: 180,
        status: 'Active'
      });

    assert(createListingRes1.status === 201, 'Regular User 1 successfully created waste listing (Selling)');
    const listing1Id = createListingRes1.body.data._id;
    assert(createListingRes1.body.data.seller.toString() === user1Id.toString(), 'Listing references User 1 as seller');

    // -------------------------------------------------------------
    // Test 10: Ownership Protection - User 2 Cannot Edit or Delete User 1's Listing
    // -------------------------------------------------------------
    const editOtherRes = await request(app)
      .put(`/api/listings/${listing1Id}`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ title: 'Malicious modification of title' });
    assert(editOtherRes.status === 403, 'User 2 forbidden from editing User 1 listing (HTTP 403)');

    const deleteOtherRes = await request(app)
      .delete(`/api/listings/${listing1Id}`)
      .set('Authorization', `Bearer ${user2Token}`);
    assert(deleteOtherRes.status === 403, 'User 2 forbidden from deleting User 1 listing (HTTP 403)');

    // User 1 CAN edit their own listing
    const editOwnRes = await request(app)
      .put(`/api/listings/${listing1Id}`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ askingPrice: 195, status: 'Active' });
    assert(editOwnRes.status === 200, 'User 1 successfully edited their own listing (HTTP 200)');

    // -------------------------------------------------------------
    // Test 11: Self-Purchase Prevention (User 1 cannot buy own listing)
    // -------------------------------------------------------------
    const selfPurchase = await request(app)
      .post('/api/orders/direct-purchase')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        listingId: listing1Id,
        quantity: 50,
        termsAccepted: true
      });
    assert(selfPurchase.status === 400 && selfPurchase.body.message.includes('cannot purchase your own'), 'User cannot purchase their own waste listing');

    // -------------------------------------------------------------
    // Test 12: Buying - User 2 Purchases from User 1 (Order 1)
    // -------------------------------------------------------------
    const buyRes1 = await request(app)
      .post('/api/orders/direct-purchase')
      .set('Authorization', `Bearer ${user2Token}`)
      .send({
        listingId: listing1Id,
        quantity: 100,
        termsAccepted: true
      });

    assert(buyRes1.status === 201, 'User 2 successfully purchased User 1 listing (User 2 as Buyer)');
    const order1Id = buyRes1.body.data._id;
    assert(buyRes1.body.data.buyer.toString() === user2Id.toString(), 'Order 1 references User 2 as Buyer');
    assert(buyRes1.body.data.seller.toString() === user1Id.toString(), 'Order 1 references User 1 as Seller');

    // -------------------------------------------------------------
    // Test 13: Dual Role Test - User 2 now sells, User 1 now buys!
    // -------------------------------------------------------------
    // User 2 creates a listing (acting as Seller)
    const createListingRes2 = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${user2Token}`)
      .send({
        title: 'HDPE Granules Recycled Flakes Batch B',
        wasteType: 'Plastics',
        quantity: 300,
        unit: 'kg',
        description: 'Clean post-industrial HDPE polymer granules',
        askingPrice: 85,
        status: 'Active'
      });
    assert(createListingRes2.status === 201, 'User 2 can also create listings (User 2 now acting as Seller)');
    const listing2Id = createListingRes2.body.data._id;

    // User 1 purchases from User 2 (User 1 now acting as Buyer!)
    const buyRes2 = await request(app)
      .post('/api/orders/direct-purchase')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        listingId: listing2Id,
        quantity: 50,
        termsAccepted: true
      });
    assert(buyRes2.status === 201, 'User 1 successfully purchased User 2 listing (User 1 now acting as Buyer)');
    const order2Id = buyRes2.body.data._id;
    assert(buyRes2.body.data.buyer.toString() === user1Id.toString(), 'Order 2 references User 1 as Buyer');
    assert(buyRes2.body.data.seller.toString() === user2Id.toString(), 'Order 2 references User 2 as Seller');

    // -------------------------------------------------------------
    // Test 14: Order Authorization - Unrelated User Cannot View Order
    // -------------------------------------------------------------
    const testEmail3 = `stranger_user_${Date.now()}@example.com`;
    const regRes3 = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Stranger User',
        email: testEmail3,
        password: 'password123',
        confirmPassword: 'password123',
        securityQuestions: defaultTestSecurityQuestions
      });
    const strangerToken = regRes3.body.token;

    const strangerViewOrder = await request(app)
      .get(`/api/orders/${order1Id}`)
      .set('Authorization', `Bearer ${strangerToken}`);
    assert(strangerViewOrder.status === 403, 'Unrelated third party cannot view order details (HTTP 403 Forbidden)');

    // Buyer and Seller CAN view order details
    const buyerViewOrder = await request(app)
      .get(`/api/orders/${order1Id}`)
      .set('Authorization', `Bearer ${user2Token}`);
    assert(buyerViewOrder.status === 200, 'Buyer can view order details (HTTP 200)');

    const sellerViewOrder = await request(app)
      .get(`/api/orders/${order1Id}`)
      .set('Authorization', `Bearer ${user1Token}`);
    assert(sellerViewOrder.status === 200, 'Seller can view order details (HTTP 200)');

    // -------------------------------------------------------------
    // Test 15: Orders Query Filters (type=purchases, type=sales)
    // -------------------------------------------------------------
    const user1Purchases = await request(app)
      .get('/api/orders?type=purchases')
      .set('Authorization', `Bearer ${user1Token}`);
    assert(user1Purchases.status === 200, 'User 1 fetches purchases via ?type=purchases');
    assert(user1Purchases.body.data.every(o => (o.buyer?._id || o.buyer)?.toString() === user1Id.toString()), 'All returned orders in purchases have User 1 as buyer');

    const user1Sales = await request(app)
      .get('/api/orders?type=sales')
      .set('Authorization', `Bearer ${user1Token}`);
    assert(user1Sales.status === 200, 'User 1 fetches sales via ?type=sales');
    assert(user1Sales.body.data.every(o => (o.seller?._id || o.seller)?.toString() === user1Id.toString()), 'All returned orders in sales have User 1 as seller');

    // -------------------------------------------------------------
    // Test 16: Terms & Conditions Config Check
    // -------------------------------------------------------------
    const termsRes = await request(app).get('/api/orders/terms-config');
    assert(termsRes.status === 200 && (termsRes.body.data?.metadata?.version || termsRes.body.success), 'Terms & Conditions config endpoint works properly');

    // Clean up test listings
    await request(app).delete(`/api/listings/${listing1Id}`).set('Authorization', `Bearer ${user1Token}`);
    await request(app).delete(`/api/listings/${listing2Id}`).set('Authorization', `Bearer ${user2Token}`);

    console.log('\n================================================================');
    console.log(`  VERIFICATION RESULTS: ${passed} PASSED, ${failed} FAILED       `);
    console.log('================================================================\n');

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Fatal test runner error:', err);
    process.exit(1);
  }
};

runVerificationTests();
