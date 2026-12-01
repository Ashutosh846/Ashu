import { Router } from 'express';
import {
  getMediaLibrary,
  uploadSingleMedia,
  uploadMultipleMedia,
  deleteMedia,
} from '../controllers/mediaController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { uploadMiddleware } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(protectAdmin);
router.get('/', getMediaLibrary);
router.post('/upload', uploadMiddleware.single('file'), uploadSingleMedia);
router.post('/upload-multiple', uploadMiddleware.array('files', 10), uploadMultipleMedia);
router.delete('/:id', deleteMedia);

export default router;
