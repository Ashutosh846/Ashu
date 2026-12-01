import mongoose from 'mongoose';

export const mediaRefSchema = new mongoose.Schema(
  {
    url: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
    resourceType: { type: String, trim: true, default: 'image' },
    alt: { type: String, trim: true, default: '' },
    originalName: { type: String, trim: true, default: '' },
    mediaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Media',
      default: null,
    },
  },
  { _id: false }
);
