import { Router } from 'express';
import {
  getPublicSkills,
  getAllSkillsAdmin,
  createSkill,
  updateSkill,
  deleteSkill,
  reorderSkills,
} from '../controllers/skillController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { skillSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', getPublicSkills);
router.get('/admin/all', protectAdmin, getAllSkillsAdmin);
router.patch('/reorder', protectAdmin, reorderSkills);
router.post('/', protectAdmin, validateBody(skillSchema), createSkill);
router.put('/:id', protectAdmin, validateBody(skillSchema), updateSkill);
router.delete('/:id', protectAdmin, deleteSkill);

export default router;
