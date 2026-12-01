import { Router } from 'express';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { createCrudHandlers } from '../controllers/crudFactory.js';

export const createCrudRouter = (Model, joiSchema, options = {}) => {
  const router = Router();
  const handlers = createCrudHandlers(Model, options);

  router.get('/', handlers.getPublic);
  router.get('/admin/all', protectAdmin, handlers.getAllAdmin);
  router.post('/', protectAdmin, validateBody(joiSchema), handlers.create);
  router.put('/:id', protectAdmin, validateBody(joiSchema), handlers.update);
  router.delete('/:id', protectAdmin, handlers.remove);

  return router;
};
