import {
  createPaymentOrder,
  getPlanCatalog,
  listUserPayments,
  processWebhookEvent,
  verifyCheckoutPayment,
} from '../services/payment.service.js';
import {
  createOrderSchema,
  verifyPaymentSchema,
} from '../validators/payment.validator.js';

/**
 * GET /api/payments/plans
 */
export function listPlans(_req, res) {
  res.status(200).json({
    plans: getPlanCatalog(),
  });
}

/**
 * POST /api/payments/orders
 */
export async function createOrder(req, res, next) {
  try {
    const validated = createOrderSchema.parse(req.body);
    const result = await createPaymentOrder(req.user, validated);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/payments/verify
 */
export async function verifyPayment(req, res, next) {
  try {
    const validated = verifyPaymentSchema.parse(req.body);
    const result = await verifyCheckoutPayment(req.user._id, validated);
    res.status(200).json({
      message: result.alreadyProcessed
        ? 'Payment already verified.'
        : 'Payment verified and workspace plan activated.',
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/payments/history
 */
export async function getPaymentHistory(req, res, next) {
  try {
    const payments = await listUserPayments(req.user._id);
    res.status(200).json({ payments });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/payments/webhook (raw body required for HMAC signature check)
 */
export async function handleWebhook(req, res, next) {
  try {
    const signature = req.get('x-razorpay-signature');
    const result = await processWebhookEvent(req.body, signature);
    res.status(200).json({ ok: true, ...result });
  } catch (error) {
    next(error);
  }
}
