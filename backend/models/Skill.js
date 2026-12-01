import mongoose from 'mongoose';

export const SKILL_CATEGORIES = [
  'Frontend Development',
  'Backend Development',
  'Programming Languages',
  'Databases',
  'Cloud & DevOps',
  'Tools & Technologies',
];

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      maxlength: 80,
    },
    icon: {
      type: String,
      trim: true,
      default: 'Code2',
    },
    iconUrl: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Skill category is required'],
      enum: SKILL_CATEGORIES,
    },
    proficiency: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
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

skillSchema.index({ category: 1, displayOrder: 1 });
skillSchema.index({ isVisible: 1, displayOrder: 1 });

export default mongoose.model('Skill', skillSchema);
