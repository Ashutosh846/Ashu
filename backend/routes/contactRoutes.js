import { Router } from 'express';
import { submitContactMessage } from '../controllers/contactController.js';
import { contactRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { contactSchema } from '../validators/schemas.js';

const router = Router();

router.post('/', contactRateLimiter, validateBody(contactSchema), submitContactMessage);

export default router;
