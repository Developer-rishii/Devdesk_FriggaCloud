import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { getEffectivePlan } from '../config/planCatalog.js';

const SALT_ROUNDS = 10;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [
        function requireLocalPassword() {
          return !this.googleId;
        },
        'Password is required',
      ],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    authProvider: {
      type: String,
      enum: ['local', 'google', 'both'],
      default: 'local',
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    passwordResetTokenHash: {
      type: String,
      select: false,
      default: null,
    },
    passwordResetExpiresAt: {
      type: Date,
      select: false,
      default: null,
    },
    role: {
      type: String,
      enum: ['member', 'developer', 'manager'],
      default: 'developer',
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    coverUrl: {
      type: String,
      default: '',
    },
    plan: {
      type: String,
      enum: ['starter', 'pro', 'enterprise'],
      default: 'starter',
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'yearly', null],
      default: null,
    },
    planExpiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password') || !this.password || this.$locals.passwordAlreadyHashed) {
    return next();
  }
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
  return next();
});

userSchema.statics.createWithPasswordHash = async function createWithPasswordHash(
  values
) {
  const user = new this(values);
  user.$locals.passwordAlreadyHashed = true;
  await user.save();
  return user;
};

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  if (!this.password || !candidatePassword) {
    return Promise.resolve(false);
  }
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  const effectivePlan = getEffectivePlan(this);
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    authProvider: this.authProvider || 'local',
    emailVerified: this.emailVerified,
    avatarUrl: this.avatarUrl || '',
    coverUrl: this.coverUrl || '',
    plan: effectivePlan.id,
    billingCycle: effectivePlan.id === 'starter' ? null : this.billingCycle || null,
    planExpiresAt: effectivePlan.id === 'starter' ? null : this.planExpiresAt || null,
    entitlements: effectivePlan.entitlements,
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);
