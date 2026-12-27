import { createHmac, timingSafeEqual } from 'node:crypto';
import Razorpay from 'razorpay';
import {
  PLAN_CATALOG,
  getPublicPlanCatalog,
} from '../config/planCatalog.js';
import { Payment } from '../models/Payment.model.js';
import { User } from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';

const DAY_MS = 24 * 60 * 60 * 1000;

let razorpayClientOverride = null;

/**
 * Override the Razorpay client in automated tests.
 */
export function setRazorpayClientForTest(client) {
  razorpayClientOverride = client;
}

function getRazorpayClient() {
  if (razorpayClientOverride) return razorpayClientOverride;

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new AppError('Razorpay payment gateway is not configured.', 503);
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export function verifyHmacSignature(payload, signature, secret) {
  if (!payload || !signature || !secret) return false;
  const expected = createHmac('sha256', secret).update(payload).digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(String(signature), 'utf8');
  return (
    expectedBuf.length === actualBuf.length &&
    timingSafeEqual(expectedBuf, actualBuf)
  );
}

/**
 * Return the public plan catalog.
 */
export function getPlanCatalog() {
  return getPublicPlanCatalog();
}

/**
 * Create a server-priced Razorpay INR order for a one-time workspace pass.
 */
export async function createPaymentOrder(user, { planId, billingCycle }) {
  const plan = PLAN_CATALOG[planId];
  if (!plan || plan.id === 'starter') {
    throw new AppError('Select a valid paid workspace plan.', 400);
  }

  const amountPaise = plan.prices[billingCycle];
  const durationDays = plan.durationDays[billingCycle];
  if (!amountPaise || !durationDays) {
    throw new AppError('Invalid billing cycle selected.', 400);
  }

  const client = getRazorpayClient();
  const receipt = `dd_${user._id.toString().slice(-8)}_${Date.now()}`;
  const order = await client.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt,
    notes: {
      userId: user._id.toString(),
      planId,
      billingCycle,
    },
  });

  const payment = await Payment.create({
    user: user._id,
    plan: planId,
    billingCycle,
    amountPaise,
    currency: 'INR',
    durationDays,
    razorpayOrderId: order.id,
    status: 'created',
  });

  return {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    order: {
      id: order.id,
      amount: amountPaise,
      currency: 'INR',
      receipt,
    },
    payment: payment.toSafeObject(),
  };
}

/**
 * Idempotently capture a payment and grant/extend the user's flat workspace plan.
 */
async function capturePaymentRecord(payment, razorpayPaymentId) {
  if (payment.status === 'captured' || payment.status === 'refunded') {
    const existingUser = await User.findById(payment.user);
    return {
      payment: payment.toSafeObject(),
      user: existingUser ? existingUser.toSafeObject() : null,
      alreadyProcessed: true,
    };
  }

  const now = new Date();
  const user = await User.findById(payment.user);
  if (!user) {
    throw new AppError('Associated user account not found.', 404);
  }

  const hasActiveSamePlan =
    user.plan === payment.plan &&
    user.planExpiresAt &&
    new Date(user.planExpiresAt) > now;
  const baseDate = hasActiveSamePlan ? new Date(user.planExpiresAt) : now;
  const planExpiresAt = new Date(
    baseDate.getTime() + payment.durationDays * DAY_MS
  );

  const updatedPayment = await Payment.findOneAndUpdate(
    { _id: payment._id, status: { $in: ['created', 'failed'] } },
    {
      $set: {
        status: 'captured',
        razorpayPaymentId,
        capturedAt: now,
        planExpiresAt,
        failureReason: '',
      },
    },
    { new: true }
  );

  if (!updatedPayment) {
    const latestPayment = await Payment.findById(payment._id);
    return {
      payment: latestPayment.toSafeObject(),
      user: user.toSafeObject(),
      alreadyProcessed: true,
    };
  }

  user.plan = updatedPayment.plan;
  user.billingCycle = updatedPayment.billingCycle;
  user.planExpiresAt = planExpiresAt;
  await user.save();

  return {
    payment: updatedPayment.toSafeObject(),
    user: user.toSafeObject(),
    alreadyProcessed: false,
  };
}

/**
 * Verify a Razorpay Checkout signature and activate the user's plan.
 */
export async function verifyCheckoutPayment(
  userId,
  { razorpay_order_id, razorpay_payment_id, razorpay_signature }
) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw new AppError('Razorpay payment gateway is not configured.', 503);
  }

  const payment = await Payment.findOne({
    razorpayOrderId: razorpay_order_id,
    user: userId,
  });
  if (!payment) {
    throw new AppError('Payment order not found.', 404);
  }

  const signedPayload = `${razorpay_order_id}|${razorpay_payment_id}`;
  if (!verifyHmacSignature(signedPayload, razorpay_signature, secret)) {
    throw new AppError('Invalid payment signature.', 400);
  }

  return capturePaymentRecord(payment, razorpay_payment_id);
}

/**
 * Process a signed Razorpay webhook event idempotently.
 */
export async function processWebhookEvent(rawBody, signatureHeader) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new AppError('Razorpay webhook secret is not configured.', 503);
  }

  if (!verifyHmacSignature(rawBody, signatureHeader, webhookSecret)) {
    throw new AppError('Invalid webhook signature.', 400);
  }

  let event;
  try {
    event = JSON.parse(rawBody.toString('utf8'));
  } catch {
    throw new AppError('Malformed webhook payload.', 400);
  }

  const eventType = event?.event;
  if (eventType === 'payment.captured') {
    const entity = event?.payload?.payment?.entity;
    if (!entity?.order_id || !entity?.id) {
      return { handled: false, event: eventType };
    }
    const payment = await Payment.findOne({ razorpayOrderId: entity.order_id });
    if (!payment) {
      return { handled: false, event: eventType };
    }
    const result = await capturePaymentRecord(payment, entity.id);
    return { handled: true, event: eventType, ...result };
  }

  if (eventType === 'payment.failed') {
    const entity = event?.payload?.payment?.entity;
    if (!entity?.order_id) {
      return { handled: false, event: eventType };
    }
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: entity.order_id, status: 'created' },
      {
        $set: {
          status: 'failed',
          razorpayPaymentId: entity.id || undefined,
          failureReason:
            entity.error_description || entity.error_reason || 'Payment failed.',
        },
      },
      { new: true }
    );
    return { handled: Boolean(payment), event: eventType };
  }

  if (eventType === 'refund.processed' || eventType === 'payment.refunded') {
    const refundEntity = event?.payload?.refund?.entity;
    const paymentEntity = event?.payload?.payment?.entity;
    const razorpayPaymentId = refundEntity?.payment_id || paymentEntity?.id;
    if (!razorpayPaymentId) {
      return { handled: false, event: eventType };
    }

    const updatedPayment = await Payment.findOneAndUpdate(
      { razorpayPaymentId, status: { $ne: 'refunded' } },
      {
        $set: {
          status: 'refunded',
          refundedAt: new Date(),
          razorpayRefundId: refundEntity?.id || null,
        },
      },
      { new: true }
    );

    if (!updatedPayment) {
      return { handled: true, event: eventType, alreadyProcessed: true };
    }

    const newerActivePayment = await Payment.findOne({
      user: updatedPayment.user,
      status: 'captured',
      _id: { $ne: updatedPayment._id },
      planExpiresAt: { $gt: new Date() },
    }).sort({ planExpiresAt: -1 });

    if (newerActivePayment) {
      await User.findByIdAndUpdate(updatedPayment.user, {
        $set: {
          plan: newerActivePayment.plan,
          billingCycle: newerActivePayment.billingCycle,
          planExpiresAt: newerActivePayment.planExpiresAt,
        },
      });
    } else {
      await User.findByIdAndUpdate(updatedPayment.user, {
        $set: {
          plan: 'starter',
          billingCycle: null,
          planExpiresAt: null,
        },
      });
    }

    return { handled: true, event: eventType };
  }

  return { handled: false, event: eventType };
}

/**
 * List payment history for the authenticated user.
 */
export async function listUserPayments(userId) {
  const payments = await Payment.find({ user: userId }).sort({ createdAt: -1 });
  return payments.map((item) => item.toSafeObject());
}
