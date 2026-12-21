const http = require('http');

function postJson(path, payload) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function verifyLive() {
  console.log('--- Testing Live API on port 5000 ---');

  // 1. Unknown email
  const res1 = await postJson('/api/auth/forgot-password', { email: 'unknown-random-person@example.com' });
  console.log('1. Unknown email response:', res1.status, res1.data);

  // 2. Invalid email format
  const res2 = await postJson('/api/auth/forgot-password', { email: 'invalid-email' });
  console.log('2. Invalid email response:', res2.status, res2.data);

  // 3. Password reset with invalid token
  const res3 = await postJson('/api/auth/reset-password', {
    token: 'bogus-token-12345',
    newPassword: 'Password123!',
    confirmPassword: 'Password123!'
  });
  console.log('3. Invalid token response:', res3.status, res3.data);

  // 4. Password mismatch
  const res4 = await postJson('/api/auth/reset-password', {
    token: 'any-token',
    newPassword: 'Password123!',
    confirmPassword: 'Password456!'
  });
  console.log('4. Password mismatch response:', res4.status, res4.data);

  // 5. Short password
  const res5 = await postJson('/api/auth/reset-password', {
    token: 'any-token',
    newPassword: '123',
    confirmPassword: '123'
  });
  console.log('5. Short password response:', res5.status, res5.data);

  console.log('--- Live API Verification Complete ---');
}

verifyLive().catch(console.error);
