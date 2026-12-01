import Certification from '../models/Certification.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { syncMediaUsage, cleanupUnusedMediaByPublicId } from '../services/cloudinaryService.js';

export const getPublicCertifications = asyncHandler(async (_req, res) => {
  const items = await Certification.find({ isPublished: true })
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  res.json({ success: true, data: items });
});

export const getAllCertificationsAdmin = asyncHandler(async (_req, res) => {
  const items = await Certification.find().sort({ displayOrder: 1, createdAt: -1 }).lean();
  res.json({ success: true, data: items });
});

export const createCertification = asyncHandler(async (req, res) => {
  const created = await Certification.create(req.body);
  if (created.certificateMedia?.mediaId) {
    await syncMediaUsage(
      created.certificateMedia.mediaId,
      { model: 'Certification', documentId: created._id, field: 'certificateMedia' },
      'add'
    );
  }
  res.status(201).json({
    success: true,
    message: 'Certification created successfully',
    data: created,
  });
});

export const updateCertification = asyncHandler(async (req, res) => {
  const existing = await Certification.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Certification not found');
  }
  const prevMediaId = existing.certificateMedia?.mediaId?.toString();
  Object.assign(existing, req.body);
  const updated = await existing.save();
  const nextMediaId = updated.certificateMedia?.mediaId?.toString();

  if (prevMediaId && prevMediaId !== nextMediaId) {
    await syncMediaUsage(
      prevMediaId,
      { model: 'Certification', documentId: updated._id, field: 'certificateMedia' },
      'remove'
    );
  }
  if (nextMediaId && nextMediaId !== prevMediaId) {
    await syncMediaUsage(
      nextMediaId,
      { model: 'Certification', documentId: updated._id, field: 'certificateMedia' },
      'add'
    );
  }

  res.json({
    success: true,
    message: 'Certification updated successfully',
    data: updated,
  });
});

export const deleteCertification = asyncHandler(async (req, res) => {
  const existing = await Certification.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Certification not found');
  }
  const mediaId = existing.certificateMedia?.mediaId?.toString();
  const publicId = existing.certificateMedia?.publicId;
  const resourceType = existing.certificateMedia?.resourceType || 'image';

  await existing.deleteOne();

  if (mediaId) {
    await syncMediaUsage(
      mediaId,
      { model: 'Certification', documentId: existing._id, field: 'certificateMedia' },
      'remove'
    );
  }
  if (publicId) {
    await cleanupUnusedMediaByPublicId(publicId, resourceType);
  }

  res.json({ success: true, message: 'Certification deleted successfully' });
});
