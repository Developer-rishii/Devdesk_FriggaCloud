import { Router } from 'express';
import {
  addMember,
  create,
  details,
  list,
  remove,
  removeMember,
  update,
} from '../controllers/project.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);
router.post('/', create);
router.get('/', list);
router.get('/:id', details);
router.put('/:id', update);
router.delete('/:id', remove);
router.post('/:id/members', addMember);
router.delete('/:id/members/:memberId', removeMember);

export default router;
