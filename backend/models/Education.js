import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    institution: {
      type: String,
      required: [true, 'Institution name is required'],
      trim: true,
      maxlength: 160,
    },
    degree: {
      type: String,
      required: [true, 'Degree is required'],
      trim: true,
      maxlength: 140,
    },
    fieldOfStudy: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    grade: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1500,
      default: '',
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

educationSchema.index({ isPublished: 1, displayOrder: 1 });

export default mongoose.model('Education', educationSchema);
