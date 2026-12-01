import Project from '../models/Project.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { syncMediaUsage, cleanupUnusedMediaByPublicId } from '../services/cloudinaryService.js';

const collectProjectMedia = (doc) => {
  const entries = [];
  if (doc?.coverImage?.mediaId) {
    entries.push({ mediaId: doc.coverImage.mediaId.toString(), field: 'coverImage' });
  }
  if (Array.isArray(doc?.galleryImages)) {
    doc.galleryImages.forEach((img, index) => {
      if (img?.mediaId) {
        entries.push({ mediaId: img.mediaId.toString(), field: `galleryImages.${index}` });
      }
    });
  }
  return entries;
};

export const getPublicProjects = asyncHandler(async (req, res) => {
  const { category, featured, page = 1, limit = 12 } = req.query;
  const filter = { isPublished: true };

  if (category && category !== 'All') {
    filter.category = category;
  }
  if (featured === 'true') {
    filter.isFeatured = true;
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [projects, total, categories] = await Promise.all([
    Project.find(filter)
      .sort({ isFeatured: -1, displayOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Project.countDocuments(filter),
    Project.distinct('category', { isPublished: true }),
  ]);

  res.json({
    success: true,
    data: projects,
    categories,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
      hasMore: skip + projects.length < total,
    },
  });
});

export const getPublicProjectBySlug = asyncHandler(async (req, res) => {
  const project = await Project.findOne({
    slug: req.params.slug,
    isPublished: true,
  }).lean();

  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  res.json({ success: true, data: project });
});

export const getAllProjectsAdmin = asyncHandler(async (_req, res) => {
  const projects = await Project.find()
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  res.json({ success: true, data: projects });
});

export const getProjectByIdAdmin = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id).lean();
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }
  res.json({ success: true, data: project });
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create(req.body);
  const mediaEntries = collectProjectMedia(project);
  for (const item of mediaEntries) {
    await syncMediaUsage(
      item.mediaId,
      { model: 'Project', documentId: project._id, field: item.field },
      'add'
    );
  }

  res.status(201).json({
    success: true,
    message: 'Project created successfully',
    data: project,
  });
});

export const updateProject = asyncHandler(async (req, res) => {
  const existing = await Project.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Project not found');
  }

  const prevMedia = collectProjectMedia(existing);
  Object.assign(existing, req.body);
  const updated = await existing.save();
  const nextMedia = collectProjectMedia(updated);

  for (const item of prevMedia) {
    await syncMediaUsage(
      item.mediaId,
      { model: 'Project', documentId: updated._id, field: item.field },
      'remove'
    );
  }
  for (const item of nextMedia) {
    await syncMediaUsage(
      item.mediaId,
      { model: 'Project', documentId: updated._id, field: item.field },
      'add'
    );
  }

  res.json({
    success: true,
    message: 'Project updated successfully',
    data: updated,
  });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const existing = await Project.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Project not found');
  }

  const prevMedia = collectProjectMedia(existing);
  const publicIdsToCheck = [
    existing.coverImage?.publicId,
    ...(existing.galleryImages || []).map((g) => g.publicId),
  ].filter(Boolean);

  await existing.deleteOne();

  for (const item of prevMedia) {
    await syncMediaUsage(
      item.mediaId,
      { model: 'Project', documentId: existing._id, field: item.field },
      'remove'
    );
  }

  for (const publicId of publicIdsToCheck) {
    await cleanupUnusedMediaByPublicId(publicId, 'image');
  }

  res.json({
    success: true,
    message: 'Project deleted successfully',
  });
});
