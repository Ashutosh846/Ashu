import mongoose from 'mongoose';
import { mediaRefSchema } from './mediaRefSchema.js';

const highlightSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 60 },
    value: { type: String, required: true, trim: true, maxlength: 80 },
  },
  { _id: false }
);

const aboutSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'primary',
      unique: true,
    },
    sectionLabel: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    headline: {
      type: String,
      required: [true, 'About headline is required'],
      trim: true,
      maxlength: 200,
    },
    biography: {
      type: String,
      required: [true, 'About biography is required'],
      trim: true,
      maxlength: 4000,
    },
    educationSummary: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    careerGoals: {
      type: String,
      trim: true,
      maxlength: 1200,
      default: '',
    },
    interests: {
      type: [String],
      default: [],
    },
    highlights: {
      type: [highlightSchema],
      default: [],
    },
    yearsOfExperience: {
      type: Number,
      min: 0,
      max: 60,
      default: null,
    },
    profileImage: {
      type: mediaRefSchema,
      default: () => ({}),
    },
    resumeCtaLabel: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.model('About', aboutSchema);
