import Media from '../models/Media.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import {
  uploadBufferToCloudinary,
  createMediaRecord,
  deleteFromCloudinary,
} from '../services/cloudinaryService.js';

export const getMediaLibrary = asyncHandler(async (req, res) => {
  const { resourceType, folder, search } = req.query;
  const filter = {};

  if (resourceType && resourceType !== 'all') {
    filter.resourceType = resourceType;
  }
  if (folder && folder !== 'all') {
    filter.folder = folder;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { originalName: regex }, { altText: regex }];
  }

  const media = await Media.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: media });
});

export const uploadSingleMedia = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select a file to upload');
  }

  const folder = req.body.folder || 'portfolio';
  const uploadResult = await uploadBufferToCloudinary(req.file, folder);
  const media = await createMediaRecord({
    file: req.file,
    uploadResult,
    folder,
    title: req.body.title,
    altText: req.body.altText,
    adminId: req.admin._id,
  });

  res.status(201).json({
    success: true,
    message: 'Media uploaded successfully',
    data: media,
  });
});

export const uploadMultipleMedia = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, 'Please select at least one file to upload');
  }

  const folder = req.body.folder || 'portfolio/gallery';
  const uploadedRecords = [];

  for (const file of req.files) {
    const uploadResult = await uploadBufferToCloudinary(file, folder);
    const media = await createMediaRecord({
      file,
      uploadResult,
      folder,
      adminId: req.admin._id,
    });
    uploadedRecords.push(media);
  }

  res.status(201).json({
    success: true,
    message: `${uploadedRecords.length} file(s) uploaded successfully`,
    data: uploadedRecords,
  });
});

export const deleteMedia = asyncHandler(async (req, res) => {
  const media = await Media.findById(req.params.id);
  if (!media) {
    throw new ApiError(404, 'Media item not found');
  }

  const force = req.query.force === 'true';
  if (media.usedIn && media.usedIn.length > 0 && !force) {
    throw new ApiError(
      409,
      'This media asset is currently linked to portfolio content. Remove references first or pass force=true.'
    );
  }

  await deleteFromCloudinary(media.publicId, media.resourceType);
  await media.deleteOne();

  res.json({ success: true, message: 'Media deleted successfully' });
});
