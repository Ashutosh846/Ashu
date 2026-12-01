import { Router } from 'express';
import {
  getMessagesAdmin,
  updateMessageStatus,
  deleteMessage,
} from '../controllers/contactController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { messageStatusSchema } from '../validators/schemas.js';

const router = Router();

router.use(protectAdmin);
router.get('/', getMessagesAdmin);
router.patch('/:id/status', validateBody(messageStatusSchema), updateMessageStatus);
router.delete('/:id', deleteMessage);

export default router;
