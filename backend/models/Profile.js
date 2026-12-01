import mongoose from 'mongoose';
import { mediaRefSchema } from './mediaRefSchema.js';

const profileSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'primary',
      unique: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 120,
    },
    monogram: {
      type: String,
      trim: true,
      maxlength: 10,
      default: '',
    },
    title: {
      type: String,
      required: [true, 'Professional title is required'],
      trim: true,
      maxlength: 160,
    },
    introduction: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    aboutDescription: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: '',
    },
    profilePhoto: {
      type: mediaRefSchema,
      default: () => ({}),
    },
    resume: {
      type: mediaRefSchema,
      default: () => ({}),
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    availabilityStatus: {
      type: String,
      enum: ['available', 'open_to_offers', 'busy', 'unavailable'],
      default: 'available',
    },
    availabilityText: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    yearsOfExperience: {
      type: Number,
      min: 0,
      max: 60,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Profile', profileSchema);
