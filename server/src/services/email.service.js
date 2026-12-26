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

export const mailService = {
  async sendOtpEmail(email, code, purpose) {
    const from = process.env.SMTP_FROM || process.env.SMTP_USER;
    if (!from) {
      throw new AppError('Email verification is not configured.', 503);
    }
    const action =
      purpose === 'registration' ? 'verify your DevDesk account' : 'sign in to DevDesk';
    await getTransport().sendMail({
      from,
      to: email,
      subject: 'Your DevDesk verification code',
      text: `Your DevDesk code to ${action} is ${code}. It expires in 10 minutes.`,
      html: `<p>Your DevDesk code to ${action} is <strong>${code}</strong>.</p><p>It expires in 10 minutes.</p>`,
    });
  },
};
