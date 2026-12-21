/**
 * Verification Test Suite for gstinapi.in GSTIN Verification Integration
 */

const assert = require('assert');
const http = require('http');
const express = require('express');
const jwt = require('jsonwebtoken');

process.env.NODE_ENV = 'test';

const {
  normalizeGstin,
  isValidGstinFormat,
  verifyGstinWithApi
} = require('../utils/gstinService');
const gstRoutes = require('../routes/gst');
const adminRoutes = require('../routes/admin');
const { JWT_SECRET } = require('../middleware/auth');

const makeRequest = (baseUrl, method, endpoint, body = null, headers = {}) => {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint, baseUrl);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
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
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
};

const runTests = async () => {
  let passed = 0;
  let failed = 0;

  const check = (condition, name) => {
    if (condition) {
      console.log(`  PASS: ${name}`);
      passed++;
    } else {
      console.error(`  FAIL: ${name}`);
      failed++;
    }
  };

  console.log('\n=== GSTIN Verification (gstinapi.in) Test Suite ===\n');

  // 1. Format & normalization checks
  check(normalizeGstin('  33aaacc1206d1zn ') === '33AAACC1206D1ZN', 'normalizeGstin trims and uppercases');
  check(isValidGstinFormat('33AAACC1206D1ZN') === true, 'isValidGstinFormat accepts valid GSTIN');
  check(isValidGstinFormat('00AAAAA0000A1ZT') === true, 'isValidGstinFormat accepts gstinapi.in test GSTIN');
  check(isValidGstinFormat('INVALID123') === false, 'isValidGstinFormat rejects malformed GSTIN');

  // 2. Rejects malformed GSTIN before API call
  let fetchCalled = false;
  const invalidRes = await verifyGstinWithApi('BADGSTIN', {
    apiKey: 'gak_test_key',
    fetchImpl: async () => {
      fetchCalled = true;
      return {};
    }
  });
  check(invalidRes.statusCode === 400 && invalidRes.errorCode === 'invalid_gstin' && !fetchCalled, 'verifyGstinWithApi rejects malformed GSTIN without calling API');

  // 3. Reports 503 when GSTIN_API_KEY is missing
  const unconfiguredRes = await verifyGstinWithApi('33AAACC1206D1ZN', { apiKey: '' });
  check(unconfiguredRes.statusCode === 503 && unconfiguredRes.configured === false, 'verifyGstinWithApi returns 503 when API key is missing');

  // 4. Successful Active GSTIN lookup via mock gstinapi.in response
  let capturedUrl = '';
  let capturedHeaders = {};
  const activeRes = await verifyGstinWithApi('33AAACC1206D1ZN', {
    apiKey: 'gak_live_test_123',
    includeProfile: true,
    fetchImpl: async (url, opts) => {
      capturedUrl = url;
      capturedHeaders = opts.headers;
      return {
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          gstin: '33AAACC1206D1ZN',
          credits_remaining: 95,
          response_ms: 210,
          data: {
            legal_name: 'CENTRAL WAREHOUSING CORPORATION',
            trade_name: 'CENTRAL WAREHOUSING CORPORATION',
            status: 'Active',
            taxpayer_type: 'Regular',
            registration_date: '2017-07-01',
            cancellation_date: null,
            state_code: '33',
            address: 'Chennai',
            pincode: '600015',
            block_status: 'Unblocked'
          }
        })
      };
    }
  });
  check(
    capturedUrl === 'https://www.gstinapi.in/v1/gstin/33AAACC1206D1ZN?include=profile' &&
    capturedHeaders['x-api-key'] === 'gak_live_test_123',
    'verifyGstinWithApi sends GET /v1/gstin/{gstin} with x-api-key header'
  );
  check(
    activeRes.valid === true &&
    activeRes.active === true &&
    activeRes.details.legalName === 'CENTRAL WAREHOUSING CORPORATION' &&
    activeRes.details.verificationSource === 'gstinapi.in',
    'verifyGstinWithApi maps active gstinapi.in payload correctly'
  );

  // 5. Cancelled GSTIN returns found: true, valid: false, active: false
  const cancelledRes = await verifyGstinWithApi('33AAACC1206D1ZN', {
    apiKey: 'gak_live_test_123',
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        gstin: '33AAACC1206D1ZN',
        data: {
          legal_name: 'OLD CORP',
          status: 'Cancelled',
          taxpayer_type: 'Regular'
        }
      })
    })
  });
  check(cancelledRes.found === true && cancelledRes.valid === false && cancelledRes.active === false, 'verifyGstinWithApi marks Cancelled GSTIN as inactive/invalid');

  // 6. Logical non-match (HTTP 200 with status_code: 0)
  const notFoundRes = await verifyGstinWithApi('33AAACC1206D1ZN', {
    apiKey: 'gak_live_test_123',
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        success: false,
        status_code: 0,
        message: 'GSTIN not found'
      })
    })
  });
  check(notFoundRes.found === false && notFoundRes.statusCode === 404, 'verifyGstinWithApi handles status_code: 0 as 404 not found');

  // 7. HTTP route integration test using global.fetch + global.memoryStore
  const originalFetch = global.fetch;
  const originalApiKey = process.env.GSTIN_API_KEY;
  const originalMemoryStore = global.memoryStore;

  process.env.GSTIN_API_KEY = 'gak_route_test_key';
  global.fetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      success: true,
      gstin: '00AAAAA0000A1ZT',
      credits_remaining: 99,
      response_ms: 120,
      data: {
        legal_name: 'TEST ENTERPRISES PVT LTD',
        trade_name: 'TEST ENTERPRISES',
        status: 'Active',
        taxpayer_type: 'Regular',
        registration_date: '2020-01-01',
        state_code: '00',
        address: 'Test Industrial Estate',
        pincode: '380001',
        block_status: 'Unblocked'
      }
    })
  });

  global.memoryStore = {
    users: [
      {
        _id: 'user_1',
        name: 'Regular User',
        email: 'user@example.com',
        role: 'user',
        gstin: '00AAAAA0000A1ZT',
        gstVerificationStatus: 'Pending Verification',
        isVerified: false,
        isSuspended: false
      },
      {
        _id: 'admin_1',
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
        isVerified: true,
        isSuspended: false
      }
    ],
    wasteListings: [],
    auctions: [],
    orders: [],
    complaints: []
  };

  const app = express();
  app.use(express.json());
  app.use('/api/gst', gstRoutes);
  app.use('/api/admin', adminRoutes);

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const publicRes = await makeRequest(baseUrl, 'GET', '/api/gst/verify/00AAAAA0000A1ZT');
    check(
      publicRes.status === 200 &&
      publicRes.data.success === true &&
      publicRes.data.active === true &&
      publicRes.data.data.legalName === 'TEST ENTERPRISES PVT LTD',
      'GET /api/gst/verify/:gstin returns normalized gstinapi.in verification data'
    );

    const userToken = jwt.sign({ id: 'user_1', role: 'user' }, JWT_SECRET);
    const selfVerifyRes = await makeRequest(
      baseUrl,
      'POST',
      '/api/gst/verify-account',
      { gstin: '00AAAAA0000A1ZT' },
      { Authorization: `Bearer ${userToken}` }
    );
    check(
      selfVerifyRes.status === 200 &&
      selfVerifyRes.data.user.gstVerificationStatus === 'Verified' &&
      selfVerifyRes.data.user.isVerified === true,
      'POST /api/gst/verify-account updates authenticated user verification status'
    );

    // Reset user status and test admin live verify
    global.memoryStore.users[0].gstVerificationStatus = 'Pending Verification';
    global.memoryStore.users[0].isVerified = false;
    const adminToken = jwt.sign({ id: 'admin_1', role: 'admin' }, JWT_SECRET);
    const adminVerifyRes = await makeRequest(
      baseUrl,
      'POST',
      '/api/admin/users/user_1/verify-gst',
      {},
      { Authorization: `Bearer ${adminToken}` }
    );
    check(
      adminVerifyRes.status === 200 &&
      adminVerifyRes.data.gstVerificationStatus === 'Verified' &&
      global.memoryStore.users[0].isVerified === true,
      'POST /api/admin/users/:id/verify-gst verifies user GSTIN via gstinapi.in'
    );
  } finally {
    server.close();
    global.fetch = originalFetch;
    process.env.GSTIN_API_KEY = originalApiKey;
    global.memoryStore = originalMemoryStore;
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed\n`);
  if (failed > 0) process.exit(1);
};

runTests().catch((err) => {
  console.error('Test runner error:', err);
  process.exit(1);
});
