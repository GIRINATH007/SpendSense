const nodemailer = require('nodemailer');
const { env } = require('../config/env');

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
});

const baseHtml = (content) => `
<!DOCTYPE html><html><head><meta charset="utf-8">
<style>
  body{font-family:Arial,sans-serif;background:#0F0F1A;color:#fff;margin:0;padding:0}
  .wrap{max-width:600px;margin:0 auto;padding:40px 20px}
  .logo{font-size:26px;font-weight:800;color:#6C63FF;margin-bottom:28px}
  .card{background:#1A1A2E;border-radius:16px;padding:36px}
  h1{font-size:22px;font-weight:700;margin:0 0 14px}
  p{color:#8B8FA8;line-height:1.65;margin:0 0 22px}
  .btn{display:inline-block;background:#6C63FF;color:#fff;text-decoration:none;padding:13px 30px;border-radius:10px;font-weight:600;font-size:15px}
  .footer{margin-top:26px;color:#555;font-size:12px}
</style></head><body><div class="wrap">
  <div class="logo">💜 FinTrack</div>
  <div class="card">${content}</div>
</div></body></html>`;

const sendPasswordResetEmail = async (email, name, token) => {
  const url = `fintrack://reset-password?token=${token}`;
  await transporter.sendMail({
    from: env.SMTP_FROM, to: email,
    subject: 'Reset your FinTrack password',
    html: baseHtml(`
      <h1>Reset your password</h1>
      <p>Hi ${name}, we got a request to reset your password. This link expires in <strong>1 hour</strong>.</p>
      <a href="${url}" class="btn">Reset Password</a>
      <div class="footer"><p>If you didn't request this, ignore this email.</p></div>
    `),
  });
};

const sendWelcomeEmail = async (email, name) => {
  await transporter.sendMail({
    from: env.SMTP_FROM, to: email,
    subject: 'Welcome to FinTrack 🎉',
    html: baseHtml(`
      <h1>Welcome, ${name}! 🎉</h1>
      <p>Your FinTrack account is ready. Start tracking expenses, set budgets, and take control of your finances.</p>
      <p style="color:#6C63FF;font-weight:600">Happy tracking!</p>
    `),
  });
};

module.exports = { sendPasswordResetEmail, sendWelcomeEmail };
