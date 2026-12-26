import mongoose from 'mongoose';

const emailOtpGuardSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    failedAttempts: {
      type: Number,
      default: 0,
      min: 0,
    },
    lockedUntil: {
      type: Date,
      default: null,
    },
    lastSentAt: {
      type: Date,
      default: null,
    },
    sendWindowStartedAt: {
      type: Date,
      default: null,
    },
    sendCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true },
);

export const EmailOtpGuard = mongoose.model(
  'EmailOtpGuard',
  emailOtpGuardSchema,
);
