const nodemailer = require('nodemailer');

let cachedKey = '';
let cachedTransporter = null;

function getMailConfig() {
  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  const emailUser = (process.env.EMAIL_USER || '').trim();
  // Google displays App Passwords with spaces for readability; SMTP expects the compact value.
  const emailPass = (process.env.EMAIL_PASS || '').replace(/\s+/g, '');
  const emailFrom = (process.env.EMAIL_FROM || smtpUser || emailUser || '').trim();

  if (smtpHost) {
    const port = Number(process.env.SMTP_PORT) || 587;
    const secure =
      process.env.SMTP_SECURE !== undefined
        ? process.env.SMTP_SECURE === 'true'
        : port === 465;

    return {
      configured: Boolean(smtpUser && smtpPass),
      from: emailFrom,
      key: `smtp:${smtpHost}:${port}:${secure}:${smtpUser}:${smtpPass}`,
      options: {
        host: smtpHost,
        port,
        secure,
        auth: { user: smtpUser, pass: smtpPass },
      },
    };
  }

  return {
    configured: Boolean(emailUser && emailPass),
    from: emailFrom,
    key: `gmail:${emailUser}:${emailPass}`,
    options: {
      service: 'gmail',
      auth: { user: emailUser, pass: emailPass },
    },
  };
}

function isMailerConfigured() {
  return getMailConfig().configured;
}

function getTransporter() {
  const config = getMailConfig();
  if (!config.configured) {
    return null;
  }
  if (!cachedTransporter || cachedKey !== config.key) {
    cachedTransporter = nodemailer.createTransport(config.options);
    cachedKey = config.key;
  }
  return { transporter: cachedTransporter, from: config.from };
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function sendEmail({ to, subject, text, html }) {
  const client = getTransporter();
  if (!client) {
    console.warn('Mailer not configured. Set EMAIL_USER/EMAIL_PASS or SMTP_* in Backend/.env.');
    return { sent: false, reason: 'not_configured' };
  }

  const info = await client.transporter.sendMail({
    from: `"Inkwell" <${client.from}>`,
    to,
    subject,
    text,
    html,
  });

  return { sent: true, messageId: info.messageId };
}

async function sendLoginOtpEmail({ to, fullname, otp }) {
  const safeName = escapeHtml(fullname || 'there');
  const safeOtp = escapeHtml(otp);

  return sendEmail({
    to,
    subject: 'Your Inkwell login OTP',
    text: [
      `Hi ${fullname || 'there'},`,
      '',
      'Use the 6-digit OTP below to finish signing in to Inkwell:',
      otp,
      '',
      'This code expires in 10 minutes. Do not share it with anyone.',
      'If you did not try to sign in, change your password immediately.',
    ].join('\n'),
    html: `
      <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #191918; line-height: 1.6;">
        <h2 style="font-weight: 500; margin-bottom: 16px;">Inkwell</h2>
        <p>Hi ${safeName},</p>
        <p>Enter the 6-digit OTP below to finish signing in. This code expires in <strong>10 minutes</strong>.</p>
        <div style="margin: 28px 0; padding: 18px 24px; background-color: #F5F2EB; border: 1px solid #E3DFD7; border-radius: 6px; text-align: center;">
          <span style="font-family: 'Courier New', monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1C3D5A;">
            ${safeOtp}
          </span>
        </div>
        <p style="font-family: Arial, sans-serif; font-size: 13px; color: #63605A;">
          Do not share this code with anyone.
        </p>
        <p style="font-family: Arial, sans-serif; font-size: 12px; color: #8A857C; margin-top: 32px;">
          If you didn&apos;t try to sign in, please change your password right away.
        </p>
      </div>
    `,
  });
}

async function sendPasswordResetOtpEmail({ to, fullname, otp }) {
  const safeName = escapeHtml(fullname || 'there');
  const safeOtp = escapeHtml(otp);

  return sendEmail({
    to,
    subject: 'Your Inkwell password reset OTP',
    text: [
      `Hi ${fullname || 'there'},`,
      '',
      'We received a request to reset your Inkwell password.',
      `Your 6-digit OTP is: ${otp}`,
      '',
      'This code expires in 10 minutes. Do not share it with anyone.',
      'If you did not request this, you can safely ignore this email.',
    ].join('\n'),
    html: `
      <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #191918; line-height: 1.6;">
        <h2 style="font-weight: 500; margin-bottom: 16px;">Inkwell</h2>
        <p>Hi ${safeName},</p>
        <p>Use the 6-digit OTP below to reset your password. This code expires in <strong>10 minutes</strong>.</p>
        <div style="margin: 28px 0; padding: 18px 24px; background-color: #F5F2EB; border: 1px solid #E3DFD7; border-radius: 6px; text-align: center;">
          <span style="font-family: 'Courier New', monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1C3D5A;">
            ${safeOtp}
          </span>
        </div>
        <p style="font-family: Arial, sans-serif; font-size: 13px; color: #63605A;">
          Do not share this code with anyone.
        </p>
        <p style="font-family: Arial, sans-serif; font-size: 12px; color: #8A857C; margin-top: 32px;">
          If you didn&apos;t request a password reset, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}

async function sendWelcomeEmail({ to, fullname }) {
  const clientUrl = (
    process.env.CLIENT_URL ||
    process.env.FRONTEND_URL ||
    'http://localhost:5173'
  ).replace(/\/$/, '');
  const safeName = escapeHtml(fullname || 'there');
  const dashboardUrl = `${clientUrl}/dashboard`;
  const safeDashboardUrl = escapeHtml(dashboardUrl);

  return sendEmail({
    to,
    subject: 'Welcome to Inkwell',
    text: [
      `Hi ${fullname || 'there'},`,
      '',
      'Welcome to Inkwell! Your account is ready.',
      `Open your studio to write and publish your first story: ${dashboardUrl}`,
    ].join('\n'),
    html: `
      <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #191918; line-height: 1.6;">
        <h2 style="font-weight: 500; margin-bottom: 16px;">Welcome to Inkwell</h2>
        <p>Hi ${safeName},</p>
        <p>Your account is ready. Draft essays, add cover photography, and publish directly to your author profile.</p>
        <p style="margin: 28px 0;">
          <a href="${safeDashboardUrl}" style="background-color: #1C3D5A; color: #FAF8F4; padding: 12px 22px; text-decoration: none; border-radius: 6px; font-family: Arial, sans-serif; font-size: 14px;">
            Open your studio
          </a>
        </p>
      </div>
    `,
  });
}

module.exports = {
  isMailerConfigured,
  sendEmail,
  sendLoginOtpEmail,
  sendPasswordResetOtpEmail,
  sendWelcomeEmail,
};
