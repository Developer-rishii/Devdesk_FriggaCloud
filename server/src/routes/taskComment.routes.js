import { Router } from 'express';
import { remove } from '../controllers/taskComment.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);
router.delete('/:id', remove);

export default router;
