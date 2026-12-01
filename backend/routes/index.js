import { Router } from 'express';
import authRoutes from './authRoutes.js';
import skillRoutes from './skillRoutes.js';
import projectRoutes from './projectRoutes.js';
import certificationRoutes from './certificationRoutes.js';
import contactRoutes from './contactRoutes.js';
import messageRoutes from './messageRoutes.js';
import mediaRoutes from './mediaRoutes.js';
import { createSingletonRouter } from './createSingletonRoutes.js';
import { createCrudRouter } from './createCrudRoutes.js';
import {
  profileController,
  heroController,
  aboutController,
  settingsController,
  downloadResume,
} from '../controllers/singletonController.js';
import {
  getPublicPortfolioBootstrap,
  getAdminDashboardOverview,
} from '../controllers/portfolioController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';
import Service from '../models/Service.js';
import SocialLink from '../models/SocialLink.js';
import {
  profileSchema,
  heroSchema,
  aboutSchema,
  settingsSchema,
  experienceSchema,
  educationSchema,
  serviceSchema,
  socialLinkSchema,
} from '../validators/schemas.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

router.get('/portfolio', getPublicPortfolioBootstrap);
router.get('/dashboard/overview', protectAdmin, getAdminDashboardOverview);

router.use('/auth', authRoutes);
router.get('/profile/resume/download', downloadResume);
router.use('/profile', createSingletonRouter(profileController, profileSchema));
router.use('/hero', createSingletonRouter(heroController, heroSchema));
router.use('/about', createSingletonRouter(aboutController, aboutSchema));
router.use('/settings', createSingletonRouter(settingsController, settingsSchema));
router.use('/skills', skillRoutes);
router.use('/projects', projectRoutes);
router.use(
  '/experience',
  createCrudRouter(Experience, experienceSchema, { entityName: 'Experience' })
);
router.use(
  '/education',
  createCrudRouter(Education, educationSchema, { entityName: 'Education' })
);
router.use('/certifications', certificationRoutes);
router.use('/services', createCrudRouter(Service, serviceSchema, { entityName: 'Service' }));
router.use(
  '/social-links',
  createCrudRouter(SocialLink, socialLinkSchema, {
    visibilityField: 'isVisible',
    entityName: 'Social link',
  })
);
router.use('/contact', contactRoutes);
router.use('/messages', messageRoutes);
router.use('/media', mediaRoutes);

export default router;
