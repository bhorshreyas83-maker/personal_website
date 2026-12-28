import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || process.env.CONTACT_SERVER_PORT || 5000);

// Allowed CORS origins (comma-separated in ALLOWED_ORIGINS, defaults to local dev ports)
const allowedOrigins = (
  process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
  })
);

app.use(express.json({ limit: '100kb' }));

// Simple in-memory rate limiter (5 requests per 15 min per IP)
const rateLimitWindowMs = 15 * 60 * 1000;
const rateLimitMax = 5;
const ipRequests = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const history = (ipRequests.get(ip) || []).filter((ts) => now - ts < rateLimitWindowMs);
  if (history.length >= rateLimitMax) {
    ipRequests.set(ip, history);
    return false;
  }
  history.push(now);
  ipRequests.set(ip, history);
  return true;
}

// Periodically prune stale IP entries
setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of ipRequests.entries()) {
    const fresh = timestamps.filter((ts) => now - ts < rateLimitWindowMs);
    if (fresh.length === 0) {
      ipRequests.delete(ip);
    } else {
      ipRequests.set(ip, fresh);
    }
  }
}, 10 * 60 * 1000).unref();

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST || '';
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';
  const receiver = process.env.CONTACT_RECEIVER_EMAIL || user;
  const from = process.env.SMTP_FROM || user;

  const isConfigured = Boolean(host && user && pass && receiver);
  return { host, port, secure, user, pass, receiver, from, isConfigured };
}

function createTransporter(config) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    connectionTimeout: 4000,
    greetingTimeout: 4000,
    socketTimeout: 5000,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });
}

function validateContactPayload(body = {}) {
  const errors = {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (phone && !/^[+\d\s\-()]{7,20}$/.test(phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (subject.length < 3) {
    errors.subject = 'Please enter a subject (at least 3 characters).';
  }
  if (message.length < 10) {
    errors.message = 'Please enter a message (at least 10 characters).';
  }
  if (message.length > 5000) {
    errors.message = 'Message must be under 5000 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    clean: { name, email, phone, subject, message },
  };
}

function buildEmailHtml({ name, email, phone, subject, message }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone || 'Not provided');
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');
  const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  return `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Portfolio Inquiry</title>
  </head>
  <body style="margin:0;padding:24px;background:#07070c;font-family:Arial,Helvetica,sans-serif;color:#f3f4f6;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#111827;border:1px solid #1f2937;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:28px 32px;background:linear-gradient(135deg,#7c3aed 0%,#0284c7 55%,#06b6d4 100%);">
          <h1 style="margin:0;font-size:22px;color:#ffffff;">New Portfolio Message</h1>
          <p style="margin:6px 0 0;font-size:14px;color:#e0f2fe;">Received via shreyasbhor portfolio contact form</p>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 32px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin-bottom:20px;">
            <tr>
              <td style="padding:10px 0;color:#9ca3af;font-size:13px;width:110px;border-bottom:1px solid #1f2937;">Name</td>
              <td style="padding:10px 0;color:#f9fafb;font-size:14px;font-weight:bold;border-bottom:1px solid #1f2937;">${safeName}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#9ca3af;font-size:13px;border-bottom:1px solid #1f2937;">Email</td>
              <td style="padding:10px 0;color:#38bdf8;font-size:14px;border-bottom:1px solid #1f2937;">
                <a href="mailto:${safeEmail}" style="color:#38bdf8;text-decoration:none;">${safeEmail}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#9ca3af;font-size:13px;border-bottom:1px solid #1f2937;">Phone</td>
              <td style="padding:10px 0;color:#f9fafb;font-size:14px;border-bottom:1px solid #1f2937;">${safePhone}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#9ca3af;font-size:13px;border-bottom:1px solid #1f2937;">Subject</td>
              <td style="padding:10px 0;color:#f9fafb;font-size:14px;font-weight:bold;border-bottom:1px solid #1f2937;">${safeSubject}</td>
            </tr>
          </table>
          <div style="background:#0b1120;border:1px solid #1e293b;border-radius:12px;padding:18px;font-size:14px;line-height:1.6;color:#e5e7eb;">
            ${safeMessage}
          </div>
          <p style="margin:20px 0 0;font-size:12px;color:#6b7280;">
            Sent on ${timestamp} IST &bull; Reply directly to this email to respond to ${safeName}.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>
  `;
}

app.get('/api/contact/health', (_req, res) => {
  const smtp = getSmtpConfig();
  return res.json({
    ok: true,
    service: 'portfolio-contact-api',
    smtpConfigured: smtp.isConfigured,
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/contact', async (req, res) => {
  try {
    // Honeypot spam protection
    if (req.body?.website) {
      return res.status(200).json({
        success: true,
        message: 'Message received.',
      });
    }

    const clientIp =
      (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
      req.socket.remoteAddress ||
      'unknown';

    if (!checkRateLimit(clientIp)) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please wait a few minutes before sending another message.',
      });
    }

    const validation = validateContactPayload(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please fix the highlighted fields and try again.',
        errors: validation.errors,
      });
    }

    const smtp = getSmtpConfig();
    if (!smtp.isConfigured) {
      return res.status(503).json({
        success: false,
        message:
          'Email delivery is not configured on the server yet. Please set SMTP_HOST, SMTP_USER, SMTP_PASS, and CONTACT_RECEIVER_EMAIL in .env.',
      });
    }

    const { clean } = validation;
    const transporter = createTransporter(smtp);

    await transporter.sendMail({
      from: `"Portfolio Contact" <${smtp.from}>`,
      to: smtp.receiver,
      replyTo: `"${clean.name.replace(/"/g, '')}" <${clean.email}>`,
      subject: `[Portfolio Inquiry] ${clean.subject}`,
      text: [
        `Name: ${clean.name}`,
        `Email: ${clean.email}`,
        `Phone: ${clean.phone || 'Not provided'}`,
        `Subject: ${clean.subject}`,
        '',
        'Message:',
        clean.message,
      ].join('\n'),
      html: buildEmailHtml(clean),
    });

    return res.status(200).json({
      success: true,
      message: 'Your message has been sent successfully! I will get back to you soon.',
    });
  } catch (error) {
    console.error('[Contact API] Failed to send email:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to send your message right now. Please try again later or email me directly.',
    });
  }
});

// Export app for testing and serverless adapters
export { app, validateContactPayload, escapeHtml };

const isDirectRun =
  process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));

if (isDirectRun) {
  app.listen(PORT, () => {
    const smtp = getSmtpConfig();
    console.log(`Portfolio Contact API running at http://localhost:${PORT}`);
    console.log(`SMTP configured: ${smtp.isConfigured ? 'YES' : 'NO (set variables in .env)'}`);
  });
}
