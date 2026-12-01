import Skill from '../models/Skill.js';
import { createCrudHandlers } from './crudFactory.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const base = createCrudHandlers(Skill, {
  visibilityField: 'isVisible',
  defaultSort: { displayOrder: 1, createdAt: 1 },
  entityName: 'Skill',
});

export const getPublicSkills = base.getPublic;
export const getAllSkillsAdmin = base.getAllAdmin;
export const createSkill = base.create;
export const updateSkill = base.update;
export const deleteSkill = base.remove;

export const reorderSkills = asyncHandler(async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) {
    return res.status(400).json({ success: false, message: 'items array is required' });
  }

  const bulkOps = items.map((item) => ({
    updateOne: {
      filter: { _id: item.id },
      update: { $set: { displayOrder: Number(item.displayOrder) || 0 } },
    },
  }));

  if (bulkOps.length > 0) {
    await Skill.bulkWrite(bulkOps);
  }

  res.json({ success: true, message: 'Skill order updated' });
});
