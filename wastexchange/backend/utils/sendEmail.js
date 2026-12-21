const nodemailer = require('nodemailer');
const { MailtrapClient } = require('mailtrap');

/**
 * Utility to dispatch emails via official Mailtrap SDK, SMTP (Gmail, Brevo, Custom), or report unconfigured state.
 * Real emails require valid SMTP credentials in backend/.env. Ethereal sandbox fallback is disabled to ensure
 * emails are only sent to real user inboxes.
 * 
 * @param {Object} options - { email, subject, message, html, category }
 */
const sendEmail = async (options) => {
  const mailtrapToken = process.env.MAILTRAP_TOKEN || process.env.MAILTRAP_API_TOKEN;
  const hasMailtrapSdk = mailtrapToken && mailtrapToken !== '<YOUR_API_TOKEN>';
  
  const hasSmtp = Boolean(
    (process.env.SMTP_HOST || process.env.SMTP_SERVICE) &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    process.env.SMTP_USER.trim() !== '' &&
    process.env.SMTP_PASS.trim() !== ''
  );

  // 1. Primary Method: Official Mailtrap SDK (Email Sending API)
  if (hasMailtrapSdk) {
    try {
      const client = new MailtrapClient({
        token: mailtrapToken
      });

      const sender = {
        email: process.env.MAILTRAP_SENDER_EMAIL || process.env.FROM_EMAIL || 'hello@demomailtrap.co',
        name: process.env.MAILTRAP_SENDER_NAME || process.env.FROM_NAME || 'ResourceX Security'
      };

      const recipients = [{ email: options.email }];

      const sendResponse = await client.send({
        from: sender,
        to: recipients,
        subject: options.subject,
        text: options.message,
        html: options.html,
        category: options.category || 'Password Recovery'
      });

      console.log(`\n📧 [REAL EMAIL DISPATCHED via Mailtrap SDK]`);
      console.log(`   To: ${options.email}`);
      console.log(`   Subject: ${options.subject}\n`);

      return {
        success: true,
        liveDelivery: true,
        info: sendResponse,
        service: 'mailtrap-sdk'
      };
    } catch (mailtrapErr) {
      console.error('[Mailtrap SDK Error]:', mailtrapErr.message || mailtrapErr);
      throw mailtrapErr;
    }
  }

  // 2. Secondary Method: SMTP Transport (Gmail, Brevo, SendGrid, Mailtrap SMTP, Custom SMTP)
  if (hasSmtp) {
    try {
      const isGmail = 
        (process.env.SMTP_SERVICE && process.env.SMTP_SERVICE.toLowerCase() === 'gmail') ||
        (process.env.SMTP_HOST && process.env.SMTP_HOST.toLowerCase().includes('gmail'));

      const isBrevo = 
        (process.env.SMTP_SERVICE && process.env.SMTP_SERVICE.toLowerCase() === 'brevo') ||
        (process.env.SMTP_HOST && process.env.SMTP_HOST.toLowerCase().includes('brevo'));

      const isMailtrap = process.env.SMTP_HOST && process.env.SMTP_HOST.toLowerCase().includes('mailtrap');

      let transportConfig;
      if (isGmail) {
        transportConfig = {
          service: 'gmail',
          auth: {
            user: process.env.SMTP_USER.trim(),
            pass: process.env.SMTP_PASS.replace(/\s+/g, '') // remove spaces from Google app password
          }
        };
      } else if (isBrevo) {
        transportConfig = {
          host: 'smtp-relay.brevo.com',
          port: parseInt(process.env.SMTP_PORT, 10) || 587,
          secure: false, // Brevo uses STARTTLS on port 587
          auth: {
            user: process.env.SMTP_USER.trim(),
            pass: process.env.SMTP_PASS.trim()
          }
        };
      } else {
        transportConfig = {
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT, 10) || (isMailtrap ? 2525 : 587),
          secure: process.env.SMTP_SECURE === 'true' || parseInt(process.env.SMTP_PORT, 10) === 465,
          auth: {
            user: process.env.SMTP_USER.trim(),
            pass: process.env.SMTP_PASS.trim()
          }
        };
      }

      const transporter = nodemailer.createTransport(transportConfig);

      const senderEmail = process.env.FROM_EMAIL || process.env.SMTP_USER;
      const message = {
        from: `"${process.env.FROM_NAME || 'ResourceX Security'}" <${senderEmail}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
        html: options.html
      };

      const info = await transporter.sendMail(message);

      const providerLabel = isBrevo ? 'Brevo (Sendinblue)' : (isGmail ? 'Gmail' : process.env.SMTP_HOST);
      console.log(`\n📧 [REAL EMAIL DISPATCHED via ${providerLabel}]`);
      console.log(`   To: ${options.email}`);
      console.log(`   Subject: ${options.subject}`);
      console.log(`   MessageId: ${info.messageId}\n`);

      return {
        success: true,
        liveDelivery: true,
        info,
        service: isBrevo ? 'brevo' : (isGmail ? 'gmail' : 'smtp')
      };
    } catch (smtpErr) {
      console.error('[SMTP Error]: Failed to deliver email to personal inbox:', smtpErr.message || smtpErr);
      throw smtpErr;
    }
  }

  // 3. Fallback: No credentials provided
  // DO NOT use Ethereal - real emails to personal inboxes cannot be sent without valid SMTP credentials
  console.warn(`\n⚠️ [EMAIL NOT CONFIGURED]`);
  console.warn(`   Target: ${options.email}`);
  console.warn(`   Reason: No SMTP credentials configured in backend/.env.`);
  console.warn(`   Action required: Add Gmail App Password or SMTP credentials to backend/.env to deliver to personal email.\n`);

  return {
    success: false,
    liveDelivery: false,
    notConfigured: true,
    service: 'unconfigured',
    message: 'Live email credentials not configured in backend/.env'
  };
};

module.exports = sendEmail;
