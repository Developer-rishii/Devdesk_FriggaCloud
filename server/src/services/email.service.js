import nodemailer from 'nodemailer';
import { AppError } from '../utils/AppError.js';

let transport;

function getTransport() {
  if (transport) return transport;

  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } =
    process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    throw new AppError('Email verification is not configured.', 503);
  }

  transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: SMTP_SECURE === 'true',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
  return transport;
}

async function sendMailMessage({ to, subject, text, html }) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  if (!from) {
    throw new AppError('Email verification is not configured.', 503);
  }
  await getTransport().sendMail({ from, to, subject, text, html });
}

export const mailService = {
  /**
   * Send a 6-digit OTP verification code for registration or login.
   */
  async sendOtpEmail(email, code, purpose) {
    const action =
      purpose === 'registration'
        ? 'verify your DevDesk account'
        : 'sign in to DevDesk';
    await sendMailMessage({
      to: email,
      subject: 'Your DevDesk verification code',
      text: `Your DevDesk code to ${action} is ${code}. It expires in 10 minutes.`,
      html: `<p>Your DevDesk code to ${action} is <strong>${code}</strong>.</p><p>It expires in 10 minutes.</p>`,
    });
  },

  /**
   * Send a password reset link with a 15-minute expiration.
   */
  async sendPasswordResetEmail(email, resetUrl) {
    await sendMailMessage({
      to: email,
      subject: 'Reset your DevDesk password',
      text: `Reset your DevDesk password using this link (expires in 15 minutes): ${resetUrl}`,
      html: `<p>Click the link below to reset your DevDesk password (expires in 15 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
    });
  },

  /**
   * Guide Google-only users to sign in with Google when forgot-password is requested.
   */
  async sendGoogleAccountNoticeEmail(email) {
    await sendMailMessage({
      to: email,
      subject: 'Sign in to DevDesk with Google',
      text: 'Your DevDesk account is linked with Google Sign-In and does not use a password. Please use "Continue with Google" to sign in.',
      html: '<p>Your DevDesk account is linked with Google Sign-In and does not use a password.</p><p>Please use <strong>Continue with Google</strong> on the login page to access your workspace.</p>',
    });
  },

  /**
   * Send an optional login notification after Google OAuth sign-in.
   */
  async sendGoogleLoginNotification(email, name) {
    await sendMailMessage({
      to: email,
      subject: 'New Google sign-in to DevDesk',
      text: `Hi ${name || 'there'}, your DevDesk account was just accessed using Google Sign-In.`,
      html: `<p>Hi ${name || 'there'},</p><p>Your DevDesk account was just accessed using <strong>Google Sign-In</strong>.</p>`,
    });
  },
};
