import { Router } from 'express';
import {
  create,
  details,
  list,
  remove,
  update,
  updateStatus,
} from '../controllers/task.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);
router.post('/', create);
router.get('/', list);
router.get('/:id', details);
router.put('/:id', update);
router.patch('/:id/status', updateStatus);
router.delete('/:id', remove);

export default router;
