import mongoose from 'mongoose';
import { mediaRefSchema } from './mediaRefSchema.js';

const floatingBadgeSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 40 },
    icon: { type: String, trim: true, default: 'Sparkles' },
    colorVariant: {
      type: String,
      enum: ['yellow', 'white', 'navy'],
      default: 'white',
    },
  },
  { _id: false }
);

const heroSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'primary',
      unique: true,
    },
    badgeText: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    heading: {
      type: String,
      required: [true, 'Hero heading is required'],
      trim: true,
      maxlength: 120,
    },
    subtitle: {
      type: String,
      required: [true, 'Hero subtitle is required'],
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      required: [true, 'Hero description is required'],
      trim: true,
      maxlength: 500,
    },
    profileImage: {
      type: mediaRefSchema,
      default: () => ({}),
    },
    primaryCtaLabel: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    primaryCtaDestination: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '#projects',
    },
    secondaryCtaLabel: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    secondaryCtaDestination: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    floatingBadges: {
      type: [floatingBadgeSchema],
      default: [],
    },
    decorativeSettings: {
      showGrid: { type: Boolean, default: true },
      showShapes: { type: Boolean, default: true },
      accentShapeStyle: {
        type: String,
        enum: ['geometric', 'blocks', 'minimal'],
        default: 'geometric',
      },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Hero', heroSchema);
