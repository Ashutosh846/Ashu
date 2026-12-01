import mongoose from 'mongoose';

const socialLinkSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: [true, 'Platform name is required'],
      trim: true,
      maxlength: 60,
    },
    label: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
    },
    icon: {
      type: String,
      trim: true,
      default: 'Globe',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

socialLinkSchema.index({ isVisible: 1, displayOrder: 1 });

export default mongoose.model('SocialLink', socialLinkSchema);
