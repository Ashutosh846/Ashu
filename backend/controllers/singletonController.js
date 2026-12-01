import Profile from '../models/Profile.js';
import Hero from '../models/Hero.js';
import About from '../models/About.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import Media from '../models/Media.js';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { syncMediaUsage } from '../services/cloudinaryService.js';

const syncRefFields = async (prevDoc, nextDoc, modelName, fields) => {
  for (const field of fields) {
    const prevId = prevDoc?.[field]?.mediaId?.toString();
    const nextId = nextDoc?.[field]?.mediaId?.toString();
    if (prevId && prevId !== nextId) {
      await syncMediaUsage(prevId, { model: modelName, documentId: nextDoc._id, field }, 'remove');
    }
    if (nextId && nextId !== prevId) {
      await syncMediaUsage(nextId, { model: modelName, documentId: nextDoc._id, field }, 'add');
    }
  }
};

const createSingletonHandlers = (Model, modelName, mediaFields = []) => ({
  get: asyncHandler(async (_req, res) => {
    const doc = await Model.findOne({ singletonKey: 'primary' }).lean();
    res.json({ success: true, data: doc || null });
  }),

  upsert: asyncHandler(async (req, res) => {
    const prevDoc = await Model.findOne({ singletonKey: 'primary' }).lean();
    const updated = await Model.findOneAndUpdate(
      { singletonKey: 'primary' },
      { ...req.body, singletonKey: 'primary' },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    if (mediaFields.length > 0) {
      await syncRefFields(prevDoc, updated, modelName, mediaFields);
    }

    res.json({
      success: true,
      message: `${modelName} saved successfully`,
      data: updated,
    });
  }),
});

export const profileController = createSingletonHandlers(Profile, 'Profile', ['profilePhoto', 'resume']);
export const heroController = createSingletonHandlers(Hero, 'Hero', ['profileImage']);
export const aboutController = createSingletonHandlers(About, 'About', ['profileImage']);
export const settingsController = createSingletonHandlers(WebsiteSettings, 'WebsiteSettings', [
  'ogImage',
  'favicon',
]);

const MIME_BY_EXT = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export const downloadResume = asyncHandler(async (_req, res) => {
  const profile = await Profile.findOne({ singletonKey: 'primary' }).lean();
  const resumeUrl = profile?.resume?.url;

  if (!resumeUrl) {
    throw new ApiError(404, 'Resume file has not been uploaded yet.');
  }

  let mediaDoc = null;
  if (profile.resume?.mediaId) {
    mediaDoc = await Media.findById(profile.resume.mediaId).lean();
  }

  const rawName = profile.resume?.originalName || mediaDoc?.originalName || '';
  const extFromName = rawName.includes('.') ? rawName.split('.').pop().toLowerCase() : '';
  const extFromFormat = (mediaDoc?.format || '').toLowerCase();
  const extFromUrl = resumeUrl.split('?')[0].includes('.')
    ? resumeUrl.split('?')[0].split('.').pop().toLowerCase()
    : '';

  const ext = ['pdf', 'doc', 'docx'].includes(extFromName)
    ? extFromName
    : ['pdf', 'doc', 'docx'].includes(extFromFormat)
    ? extFromFormat
    : ['pdf', 'doc', 'docx'].includes(extFromUrl)
    ? extFromUrl
    : 'pdf';

  const safeOwner = (profile.name || 'Resume')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const cleanOriginal = rawName
    ? rawName.replace(/[^a-zA-Z0-9._-]+/g, '_')
    : `${safeOwner}_Resume.${ext}`;
  const downloadFilename = cleanOriginal.toLowerCase().endsWith(`.${ext}`)
    ? cleanOriginal
    : `${cleanOriginal}.${ext}`;

  let upstream = await fetch(resumeUrl);
  if (!upstream.ok && profile.resume?.publicId && isCloudinaryConfigured()) {
    const signedUrl = cloudinary.url(profile.resume.publicId, {
      resource_type: profile.resume.resourceType || 'raw',
      sign_url: true,
      secure: true,
    });
    upstream = await fetch(signedUrl);
  }

  if (!upstream.ok) {
    throw new ApiError(502, 'Unable to retrieve resume file from storage.');
  }

  const buffer = Buffer.from(await upstream.arrayBuffer());
  const contentType = MIME_BY_EXT[ext] || upstream.headers.get('content-type') || 'application/pdf';

  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${downloadFilename}"`);
  res.setHeader('Content-Length', buffer.length);
  res.setHeader('Cache-Control', 'no-cache');
  res.send(buffer);
});
