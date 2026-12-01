import { Router } from 'express';
import {
  getPublicProjects,
  getPublicProjectBySlug,
  getAllProjectsAdmin,
  getProjectByIdAdmin,
  createProject,
  updateProject,
  deleteProject,
} from '../controllers/projectController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { projectSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', getPublicProjects);
router.get('/admin/all', protectAdmin, getAllProjectsAdmin);
router.get('/admin/:id', protectAdmin, getProjectByIdAdmin);
router.get('/:slug', getPublicProjectBySlug);
router.post('/', protectAdmin, validateBody(projectSchema), createProject);
router.put('/:id', protectAdmin, validateBody(projectSchema), updateProject);
router.delete('/:id', protectAdmin, deleteProject);

export default router;
