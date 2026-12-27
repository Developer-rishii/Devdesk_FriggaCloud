import { Router } from 'express';
import {
  createOrder,
  getPaymentHistory,
  listPlans,
  verifyPayment,
} from '../controllers/payment.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/plans', listPlans);
router.use(requireAuth);
router.post('/orders', createOrder);
router.post('/verify', verifyPayment);
router.get('/history', getPaymentHistory);

export default router;
