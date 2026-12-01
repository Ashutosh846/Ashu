import Joi from 'joi';
import { SKILL_CATEGORIES } from '../models/Skill.js';
import { EXPERIENCE_TYPES } from '../models/Experience.js';

const mediaRefJoi = Joi.object({
  url: Joi.string().allow('').uri({ allowRelative: false }).optional().messages({
    'string.uri': 'Media URL must be a valid URL',
  }),
  publicId: Joi.string().allow('').optional(),
  resourceType: Joi.string().allow('').optional(),
  alt: Joi.string().allow('').max(200).optional(),
  originalName: Joi.string().allow('').max(200).optional(),
  mediaId: Joi.string().allow('', null).optional(),
}).optional();

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).max(100).required(),
});

export const profileSchema = Joi.object({
  name: Joi.string().trim().min(1).max(120).required(),
  monogram: Joi.string().trim().allow('').max(10),
  title: Joi.string().trim().min(1).max(160).required(),
  introduction: Joi.string().trim().allow('').max(600),
  aboutDescription: Joi.string().trim().allow('').max(3000),
  profilePhoto: mediaRefJoi,
  resume: mediaRefJoi,
  email: Joi.string().trim().allow('').email(),
  phone: Joi.string().trim().allow('').max(40),
  location: Joi.string().trim().allow('').max(120),
  availabilityStatus: Joi.string()
    .valid('available', 'open_to_offers', 'busy', 'unavailable')
    .default('available'),
  availabilityText: Joi.string().trim().allow('').max(120),
  yearsOfExperience: Joi.number().min(0).max(60).allow(null),
});

export const heroSchema = Joi.object({
  badgeText: Joi.string().trim().allow('').max(80),
  heading: Joi.string().trim().min(1).max(120).required(),
  subtitle: Joi.string().trim().min(1).max(160).required(),
  description: Joi.string().trim().min(1).max(500).required(),
  profileImage: mediaRefJoi,
  primaryCtaLabel: Joi.string().trim().allow('').max(60),
  primaryCtaDestination: Joi.string().trim().allow('').max(200),
  secondaryCtaLabel: Joi.string().trim().allow('').max(60),
  secondaryCtaDestination: Joi.string().trim().allow('').max(300),
  floatingBadges: Joi.array()
    .items(
      Joi.object({
        label: Joi.string().trim().min(1).max(40).required(),
        icon: Joi.string().trim().allow('').max(40),
        colorVariant: Joi.string().valid('yellow', 'white', 'navy').default('white'),
      })
    )
    .max(8)
    .default([]),
  decorativeSettings: Joi.object({
    showGrid: Joi.boolean().default(true),
    showShapes: Joi.boolean().default(true),
    accentShapeStyle: Joi.string().valid('geometric', 'blocks', 'minimal').default('geometric'),
  }).optional(),
});

export const aboutSchema = Joi.object({
  sectionLabel: Joi.string().trim().allow('').max(60),
  headline: Joi.string().trim().min(1).max(200).required(),
  biography: Joi.string().trim().min(1).max(4000).required(),
  educationSummary: Joi.string().trim().allow('').max(1000),
  careerGoals: Joi.string().trim().allow('').max(1200),
  interests: Joi.array().items(Joi.string().trim().max(60)).default([]),
  highlights: Joi.array()
    .items(
      Joi.object({
        label: Joi.string().trim().min(1).max(60).required(),
        value: Joi.string().trim().min(1).max(80).required(),
      })
    )
    .default([]),
  yearsOfExperience: Joi.number().min(0).max(60).allow(null),
  profileImage: mediaRefJoi,
  resumeCtaLabel: Joi.string().trim().allow('').max(60),
});

export const skillSchema = Joi.object({
  name: Joi.string().trim().min(1).max(80).required(),
  icon: Joi.string().trim().allow('').max(60),
  iconUrl: Joi.string().trim().allow('').uri().optional(),
  category: Joi.string()
    .valid(...SKILL_CATEGORIES)
    .required(),
  proficiency: Joi.string().trim().allow('').max(40),
  displayOrder: Joi.number().integer().min(0).default(0),
  isVisible: Joi.boolean().default(true),
});

export const projectSchema = Joi.object({
  title: Joi.string().trim().min(1).max(140).required(),
  slug: Joi.string().trim().allow('').max(160),
  shortDescription: Joi.string().trim().min(1).max(300).required(),
  detailedDescription: Joi.string().trim().min(1).max(10000).required(),
  coverImage: mediaRefJoi,
  galleryImages: Joi.array()
    .items(
      Joi.object({
        url: Joi.string().uri().required(),
        publicId: Joi.string().allow('').optional(),
        caption: Joi.string().allow('').max(200).optional(),
        mediaId: Joi.string().allow('', null).optional(),
      })
    )
    .default([]),
  techStack: Joi.array().items(Joi.string().trim().max(50)).default([]),
  githubUrl: Joi.string().trim().allow('').uri().optional(),
  liveUrl: Joi.string().trim().allow('').uri().optional(),
  isFeatured: Joi.boolean().default(false),
  category: Joi.string().trim().min(1).max(80).required(),
  projectDate: Joi.string().trim().allow('').max(50),
  displayOrder: Joi.number().integer().min(0).default(0),
  isPublished: Joi.boolean().default(true),
});

export const experienceSchema = Joi.object({
  type: Joi.string()
    .valid(...EXPERIENCE_TYPES)
    .default('Work Experience'),
  organization: Joi.string().trim().min(1).max(140).required(),
  position: Joi.string().trim().min(1).max(140).required(),
  location: Joi.string().trim().allow('').max(100),
  description: Joi.string().trim().min(1).max(3000).required(),
  highlights: Joi.array().items(Joi.string().trim().max(300)).default([]),
  startDate: Joi.string().trim().min(1).max(40).required(),
  endDate: Joi.string().trim().allow('').max(40),
  isCurrent: Joi.boolean().default(false),
  displayOrder: Joi.number().integer().min(0).default(0),
  isPublished: Joi.boolean().default(true),
});

export const educationSchema = Joi.object({
  institution: Joi.string().trim().min(1).max(160).required(),
  degree: Joi.string().trim().min(1).max(140).required(),
  fieldOfStudy: Joi.string().trim().allow('').max(140),
  grade: Joi.string().trim().allow('').max(60),
  location: Joi.string().trim().allow('').max(100),
  description: Joi.string().trim().allow('').max(1500),
  startDate: Joi.string().trim().min(1).max(40).required(),
  endDate: Joi.string().trim().allow('').max(40),
  isCurrent: Joi.boolean().default(false),
  displayOrder: Joi.number().integer().min(0).default(0),
  isPublished: Joi.boolean().default(true),
});

export const certificationSchema = Joi.object({
  title: Joi.string().trim().min(1).max(160).required(),
  issuingOrganization: Joi.string().trim().min(1).max(140).required(),
  issueDate: Joi.string().trim().min(1).max(40).required(),
  expiryDate: Joi.string().trim().allow('').max(40),
  credentialId: Joi.string().trim().allow('').max(100),
  credentialUrl: Joi.string().trim().allow('').uri().optional(),
  certificateMedia: mediaRefJoi,
  description: Joi.string().trim().allow('').max(1000),
  displayOrder: Joi.number().integer().min(0).default(0),
  isPublished: Joi.boolean().default(true),
});

export const serviceSchema = Joi.object({
  title: Joi.string().trim().min(1).max(120).required(),
  description: Joi.string().trim().min(1).max(1000).required(),
  icon: Joi.string().trim().allow('').max(60),
  features: Joi.array().items(Joi.string().trim().max(120)).default([]),
  displayOrder: Joi.number().integer().min(0).default(0),
  isPublished: Joi.boolean().default(true),
});

export const socialLinkSchema = Joi.object({
  platform: Joi.string().trim().min(1).max(60).required(),
  label: Joi.string().trim().allow('').max(80),
  url: Joi.string().trim().uri().required(),
  icon: Joi.string().trim().allow('').max(60),
  displayOrder: Joi.number().integer().min(0).default(0),
  isVisible: Joi.boolean().default(true),
});

export const contactSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  email: Joi.string().trim().email().required(),
  subject: Joi.string().trim().min(2).max(200).required(),
  message: Joi.string().trim().min(10).max(5000).required(),
  website: Joi.string().allow('').max(0).optional(), // honeypot spam check
});

export const messageStatusSchema = Joi.object({
  status: Joi.string().valid('unread', 'read', 'archived').required(),
});

export const settingsSchema = Joi.object({
  siteTitle: Joi.string().trim().min(1).max(140).required(),
  siteTagline: Joi.string().trim().allow('').max(200),
  metaDescription: Joi.string().trim().allow('').max(320),
  metaKeywords: Joi.array().items(Joi.string().trim().max(50)).default([]),
  ogImage: mediaRefJoi,
  favicon: mediaRefJoi,
  navigationItems: Joi.array()
    .items(
      Joi.object({
        label: Joi.string().trim().min(1).max(40).required(),
        target: Joi.string().trim().min(1).max(200).required(),
        isExternal: Joi.boolean().default(false),
        isVisible: Joi.boolean().default(true),
        order: Joi.number().integer().min(0).default(0),
      })
    )
    .default([]),
  navCtaLabel: Joi.string().trim().allow('').max(40),
  navCtaTarget: Joi.string().trim().allow('').max(120),
  resumeButtonLabel: Joi.string().trim().allow('').max(40),
  footerIntro: Joi.string().trim().allow('').max(400),
  footerCopyrightName: Joi.string().trim().allow('').max(120),
  sectionCopy: Joi.object({
    skillsTitle: Joi.string().trim().allow('').max(120),
    skillsSubtitle: Joi.string().trim().allow('').max(240),
    projectsTitle: Joi.string().trim().allow('').max(120),
    projectsSubtitle: Joi.string().trim().allow('').max(240),
    experienceTitle: Joi.string().trim().allow('').max(120),
    experienceSubtitle: Joi.string().trim().allow('').max(240),
    servicesTitle: Joi.string().trim().allow('').max(120),
    servicesSubtitle: Joi.string().trim().allow('').max(240),
    contactTitle: Joi.string().trim().allow('').max(120),
    contactSubtitle: Joi.string().trim().allow('').max(240),
  }).optional(),
  themeConfig: Joi.object({
    enablePreloader: Joi.boolean().default(true),
    enableParallax: Joi.boolean().default(true),
  }).optional(),
});
