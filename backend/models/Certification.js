import mongoose from 'mongoose';
import { mediaRefSchema } from './mediaRefSchema.js';

const certificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Certification title is required'],
      trim: true,
      maxlength: 160,
    },
    issuingOrganization: {
      type: String,
      required: [true, 'Issuing organization is required'],
      trim: true,
      maxlength: 140,
    },
    issueDate: {
      type: String,
      required: [true, 'Issue date is required'],
      trim: true,
      maxlength: 40,
    },
    expiryDate: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    credentialId: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    credentialUrl: {
      type: String,
      trim: true,
      default: '',
    },
    certificateMedia: {
      type: mediaRefSchema,
      default: () => ({}),
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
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

certificationSchema.index({ isPublished: 1, displayOrder: 1 });

export default mongoose.model('Certification', certificationSchema);
