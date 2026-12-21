require('dotenv').config();
const sendEmail = require('./utils/sendEmail');

const targetEmail = process.argv[2] || process.env.SMTP_USER;

if (!targetEmail) {
  console.log('\n❌ Usage: node test-email-delivery.js <recipient_email@example.com>');
  console.log('   Example: node test-email-delivery.js myname@gmail.com\n');
  process.exit(1);
}

async function testDelivery() {
  console.log('\n======================================================');
  console.log('       ResourceX Live Email Delivery Diagnostic       ');
  console.log('======================================================');
  console.log(`Target Recipient : ${targetEmail}`);
  console.log(`SMTP Service     : ${process.env.SMTP_SERVICE || 'smtp'}`);
  console.log(`SMTP Host        : ${process.env.SMTP_HOST || '(not set)'}`);
  console.log(`SMTP User        : ${process.env.SMTP_USER ? process.env.SMTP_USER.replace(/(.{3}).*(@.*)/, '$1***$2') : '(empty)'}`);
  console.log(`From Sender      : ${process.env.FROM_EMAIL || process.env.SMTP_USER || '(empty)'}`);
  console.log('------------------------------------------------------');

  const testOtp = Math.floor(100000 + Math.random() * 900000).toString();

  try {
    const result = await sendEmail({
      email: targetEmail,
      subject: `ResourceX Live Test Verification Code: ${testOtp}`,
      message: `Your test verification code is ${testOtp}. This confirms your live SMTP configuration delivers directly to your inbox.`,
      html: `
        <div style="font-family: sans-serif; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; max-width: 500px;">
          <h2 style="color: #059669; margin-top: 0;">ResourceX Live Email Test</h2>
          <p>Your live verification code is:</p>
          <div style="font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #047857; margin: 20px 0;">
            ${testOtp}
          </div>
          <p style="color: #64748b; font-size: 13px;">If you received this message, your Brevo / SMTP configuration is working perfectly!</p>
        </div>
      `
    });

    if (result.liveDelivery) {
      console.log('🎉 SUCCESS: Email successfully delivered to', targetEmail);
      console.log('   Provider:', result.service);
      console.log('   MessageId:', result.info?.messageId || result.info?.id);
    } else {
      console.log('⚠️ NOT SENT: Live SMTP credentials are not configured in backend/.env.');
    }
  } catch (err) {
    console.error('❌ DELIVERY FAILED:');
    console.error('   ', err.message);
    if (err.response) {
      console.error('   Server Response:', err.response);
    }
  }
  console.log('======================================================\n');
}

testDelivery();
