import { z } from 'zod';
import { BILLING_CYCLES, PAID_PLAN_IDS } from '../config/planCatalog.js';

export const createOrderSchema = z.object({
  planId: z.enum(PAID_PLAN_IDS, {
    message: 'Select a valid paid plan (pro or enterprise).',
  }),
  billingCycle: z.enum(BILLING_CYCLES, {
    message: 'Select a valid billing cycle (monthly or yearly).',
  }),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().trim().min(1, 'Order ID is required.'),
  razorpay_payment_id: z.string().trim().min(1, 'Payment ID is required.'),
  razorpay_signature: z.string().trim().min(1, 'Payment signature is required.'),
});
