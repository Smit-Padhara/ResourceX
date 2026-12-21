const { MailtrapClient } = require('mailtrap');
require('dotenv').config();

console.log('--- Checking Mailtrap SDK Integration ---');

const token = process.env.MAILTRAP_TOKEN || process.env.MAILTRAP_API_TOKEN;

if (!token || token === '<YOUR_API_TOKEN>') {
  console.log('ℹ️  MAILTRAP_TOKEN is currently set to placeholder <YOUR_API_TOKEN>.');
  console.log('   Once you replace it in backend/.env with your real token from https://mailtrap.io/api-tokens,');
  console.log('   emails will be sent directly via the official Mailtrap SDK!');
} else {
  console.log('✅ Real MAILTRAP_TOKEN detected. Initializing client...');
  const client = new MailtrapClient({ token });
  console.log('✅ MailtrapClient successfully initialized.');
}

console.log('✅ Mailtrap SDK module loaded without errors.');
