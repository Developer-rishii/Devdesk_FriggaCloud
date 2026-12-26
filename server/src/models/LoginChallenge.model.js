import mongoose from 'mongoose';

const loginChallengeSchema = new mongoose.Schema(
  {
    challengeId: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },
    purpose: {
      type: String,
      enum: ['login', 'registration'],
      required: true,
    },
    pendingName: {
      type: String,
      default: null,
    },
    pendingPasswordHash: {
      type: String,
      default: null,
    },
    codeHash: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      expires: 0,
    },
    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true },
);

export const LoginChallenge = mongoose.model(
  'LoginChallenge',
  loginChallengeSchema,
);
