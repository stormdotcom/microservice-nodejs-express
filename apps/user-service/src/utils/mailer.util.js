/**
 * Nodemailer transporter and password-reset email. Never log reset URLs or tokens.
 */
const nodemailer = require('nodemailer');
const { loadEnv } = require('../config/env');
const { logger } = require('../config/logger');

function createTransporter() {
  const { smtp } = loadEnv();
  return nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: {
      user: smtp.user,
      pass: smtp.pass,
    },
  });
}

/**
 * @param {string} to - Recipient email.
 * @param {string} resetUrl - Full URL including raw token query param (do not log).
 */
async function sendPasswordResetEmail(to, resetUrl) {
  const { emailFrom } = loadEnv();
  const transporter = createTransporter();
  const subject = 'Reset your Car Spa password';
  const html = `
    <p>You requested a password reset.</p>
    <p><a href="${resetUrl}">Click here to set a new password</a></p>
    <p>This link expires shortly. If you did not request this, ignore this email.</p>
  `;

  try {
    const info = await transporter.sendMail({
      from: emailFrom,
      to,
      subject,
      html,
    });
    logger.info('Password reset email sent', { to, messageId: info.messageId });
  } catch (err) {
    logger.error('Password reset email failed', { to, err: err.message });
    throw err;
  }
}

module.exports = { createTransporter, sendPasswordResetEmail };
