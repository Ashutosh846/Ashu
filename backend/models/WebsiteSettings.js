import mongoose from 'mongoose';
import { mediaRefSchema } from './mediaRefSchema.js';

const navItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 40 },
    target: { type: String, required: true, trim: true, maxlength: 200 },
    isExternal: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const websiteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'primary',
      unique: true,
    },
    siteTitle: {
      type: String,
      required: [true, 'Site title is required'],
      trim: true,
      maxlength: 140,
    },
    siteTagline: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    metaDescription: {
      type: String,
      trim: true,
      maxlength: 320,
      default: '',
    },
    metaKeywords: {
      type: [String],
      default: [],
    },
    ogImage: {
      type: mediaRefSchema,
      default: () => ({}),
    },
    favicon: {
      type: mediaRefSchema,
      default: () => ({}),
    },
    navigationItems: {
      type: [navItemSchema],
      default: [],
    },
    navCtaLabel: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    navCtaTarget: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '#contact',
    },
    resumeButtonLabel: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    footerIntro: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    footerCopyrightName: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    sectionCopy: {
      skillsTitle: { type: String, trim: true, default: '' },
      skillsSubtitle: { type: String, trim: true, default: '' },
      projectsTitle: { type: String, trim: true, default: '' },
      projectsSubtitle: { type: String, trim: true, default: '' },
      experienceTitle: { type: String, trim: true, default: '' },
      experienceSubtitle: { type: String, trim: true, default: '' },
      servicesTitle: { type: String, trim: true, default: '' },
      servicesSubtitle: { type: String, trim: true, default: '' },
      contactTitle: { type: String, trim: true, default: '' },
      contactSubtitle: { type: String, trim: true, default: '' },
    },
    themeConfig: {
      enablePreloader: { type: Boolean, default: true },
      enableParallax: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export default mongoose.model('WebsiteSettings', websiteSettingsSchema);
