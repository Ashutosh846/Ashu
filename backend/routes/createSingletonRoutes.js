import { Router } from 'express';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';

export const createSingletonRouter = (controller, schema) => {
  const router = Router();
  router.get('/', controller.get);
  router.put('/', protectAdmin, validateBody(schema), controller.upsert);
  return router;
};
