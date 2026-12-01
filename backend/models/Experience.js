import mongoose from 'mongoose';

export const EXPERIENCE_TYPES = ['Work Experience', 'Internship', 'Leadership', 'Achievement'];

const experienceSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: EXPERIENCE_TYPES,
      default: 'Work Experience',
    },
    organization: {
      type: String,
      required: [true, 'Organization name is required'],
      trim: true,
      maxlength: 140,
    },
    position: {
      type: String,
      required: [true, 'Position or title is required'],
      trim: true,
      maxlength: 140,
    },
    location: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 3000,
    },
    highlights: {
      type: [String],
      default: [],
    },
    startDate: {
      type: String,
      required: [true, 'Start date is required'],
      trim: true,
      maxlength: 40,
    },
    endDate: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    isCurrent: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

experienceSchema.index({ isPublished: 1, type: 1, displayOrder: 1 });

export default mongoose.model('Experience', experienceSchema);
