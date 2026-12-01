import { Router } from 'express';
import {
  getPublicCertifications,
  getAllCertificationsAdmin,
  createCertification,
  updateCertification,
  deleteCertification,
} from '../controllers/certificationController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { certificationSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', getPublicCertifications);
router.get('/admin/all', protectAdmin, getAllCertificationsAdmin);
router.post('/', protectAdmin, validateBody(certificationSchema), createCertification);
router.put('/:id', protectAdmin, validateBody(certificationSchema), updateCertification);
router.delete('/:id', protectAdmin, deleteCertification);

export default router;
