import { Router } from 'express';
import { login, logout, getMe, changePassword } from '../controllers/authController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { loginSchema, changePasswordSchema } from '../validators/schemas.js';

const router = Router();

router.post('/login', authRateLimiter, validateBody(loginSchema), login);
router.post('/logout', logout);
router.get('/me', protectAdmin, getMe);
router.put('/change-password', protectAdmin, validateBody(changePasswordSchema), changePassword);

export default router;
