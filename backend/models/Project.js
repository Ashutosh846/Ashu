import mongoose from 'mongoose';
import slugify from 'slugify';
import { mediaRefSchema } from './mediaRefSchema.js';

const galleryItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true, default: '' },
    caption: { type: String, trim: true, maxlength: 200, default: '' },
    mediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      maxlength: 300,
    },
    detailedDescription: {
      type: String,
      required: [true, 'Detailed description is required'],
      trim: true,
      maxlength: 10000,
    },
    coverImage: {
      type: mediaRefSchema,
      default: () => ({}),
    },
    galleryImages: {
      type: [galleryItemSchema],
      default: [],
    },
    techStack: {
      type: [String],
      default: [],
    },
    githubUrl: {
      type: String,
      trim: true,
      default: '',
    },
    liveUrl: {
      type: String,
      trim: true,
      default: '',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    category: {
      type: String,
      required: [true, 'Project category is required'],
      trim: true,
      maxlength: 80,
    },
    projectDate: {
      type: String,
      trim: true,
      maxlength: 50,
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

projectSchema.pre('validate', async function generateUniqueSlug(next) {
  if (!this.title) return next();
  if (this.isModified('title') || !this.slug) {
    const baseSlug = slugify(this.title, { lower: true, strict: true }) || 'project';
    let candidate = baseSlug;
    let counter = 1;
    const Model = this.constructor;
    while (await Model.exists({ slug: candidate, _id: { $ne: this._id } })) {
      candidate = `${baseSlug}-${counter}`;
      counter += 1;
    }
    this.slug = candidate;
  }
  next();
});

projectSchema.index({ isPublished: 1, isFeatured: -1, displayOrder: 1 });
projectSchema.index({ category: 1, isPublished: 1 });

export default mongoose.model('Project', projectSchema);
