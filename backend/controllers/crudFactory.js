import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Creates standardized REST handlers for ordered, publishable portfolio collections.
 */
export const createCrudHandlers = (
  Model,
  { visibilityField = 'isPublished', defaultSort = { displayOrder: 1, createdAt: -1 }, entityName = 'Item' } = {}
) => ({
  getPublic: asyncHandler(async (req, res) => {
    const filter = visibilityField ? { [visibilityField]: true } : {};
    const items = await Model.find(filter).sort(defaultSort).lean();
    res.json({ success: true, data: items });
  }),

  getAllAdmin: asyncHandler(async (_req, res) => {
    const items = await Model.find().sort(defaultSort).lean();
    res.json({ success: true, data: items });
  }),

  create: asyncHandler(async (req, res) => {
    const created = await Model.create(req.body);
    res.status(201).json({
      success: true,
      message: `${entityName} created successfully`,
      data: created,
    });
  }),

  update: asyncHandler(async (req, res) => {
    const updated = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      throw new ApiError(404, `${entityName} not found`);
    }
    res.json({
      success: true,
      message: `${entityName} updated successfully`,
      data: updated,
    });
  }),

  remove: asyncHandler(async (req, res) => {
    const deleted = await Model.findByIdAndDelete(req.params.id);
    if (!deleted) {
      throw new ApiError(404, `${entityName} not found`);
    }
    res.json({
      success: true,
      message: `${entityName} deleted successfully`,
    });
  }),
});
