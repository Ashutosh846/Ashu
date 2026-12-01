import mongoose from 'mongoose';

const mediaUsageSchema = new mongoose.Schema(
  {
    model: { type: String, required: true },
    documentId: { type: mongoose.Schema.Types.ObjectId, required: true },
    field: { type: String, required: true },
  },
  { _id: false }
);

const mediaSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Media title is required'],
      trim: true,
      maxlength: 180,
    },
    originalName: {
      type: String,
      trim: true,
      default: '',
    },
    url: {
      type: String,
      required: [true, 'Media URL is required'],
      trim: true,
    },
    publicId: {
      type: String,
      required: [true, 'Cloudinary public ID is required'],
      unique: true,
      trim: true,
    },
    resourceType: {
      type: String,
      enum: ['image', 'raw', 'video'],
      default: 'image',
    },
    format: {
      type: String,
      trim: true,
      default: '',
    },
    bytes: {
      type: Number,
      default: 0,
    },
    width: {
      type: Number,
      default: null,
    },
    height: {
      type: Number,
      default: null,
    },
    folder: {
      type: String,
      trim: true,
      default: 'portfolio',
    },
    altText: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    usedIn: {
      type: [mediaUsageSchema],
      default: [],
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  { timestamps: true }
);

mediaSchema.index({ resourceType: 1, createdAt: -1 });
mediaSchema.index({ folder: 1 });

export default mongoose.model('Media', mediaSchema);
