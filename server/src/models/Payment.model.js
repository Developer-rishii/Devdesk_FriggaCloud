import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    plan: {
      type: String,
      enum: ['pro', 'enterprise'],
      required: true,
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'yearly'],
      required: true,
    },
    amountPaise: {
      type: Number,
      required: true,
      min: 1,
    },
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR'],
    },
    durationDays: {
      type: Number,
      required: true,
      enum: [30, 365],
    },
    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
    },
    razorpayPaymentId: {
      type: String,
      unique: true,
      sparse: true,
    },
    razorpayRefundId: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['created', 'captured', 'failed', 'refunded'],
      default: 'created',
      index: true,
    },
    failureReason: {
      type: String,
      default: '',
    },
    capturedAt: {
      type: Date,
      default: null,
    },
    refundedAt: {
      type: Date,
      default: null,
    },
    planExpiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

paymentSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id.toString(),
    plan: this.plan,
    billingCycle: this.billingCycle,
    amountPaise: this.amountPaise,
    currency: this.currency,
    durationDays: this.durationDays,
    razorpayOrderId: this.razorpayOrderId,
    razorpayPaymentId: this.razorpayPaymentId || null,
    razorpayRefundId: this.razorpayRefundId || null,
    status: this.status,
    failureReason: this.failureReason || '',
    capturedAt: this.capturedAt,
    refundedAt: this.refundedAt,
    planExpiresAt: this.planExpiresAt,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const Payment = mongoose.model('Payment', paymentSchema);
