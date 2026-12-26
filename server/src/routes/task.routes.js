import { Router } from 'express';
import {
  create,
  createComment,
  details,
  listComments,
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
router.post('/:id/comments', createComment);
router.get('/:id/comments', listComments);
router.get('/:id', details);
router.put('/:id', update);
router.patch('/:id/status', updateStatus);
router.delete('/:id', remove);

export default router;
