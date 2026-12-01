import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';
import Media from '../models/Media.js';
import { ApiError } from '../utils/ApiError.js';
import { isDocumentMime } from '../middleware/uploadMiddleware.js';

export const uploadBufferToCloudinary = (file, folder = 'portfolio') => {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      503,
      'Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend .env.'
    );
  }

  const isDoc = isDocumentMime(file.mimetype);
  const resourceType = isDoc ? 'raw' : 'image';
  const extMatch = (file.originalname || '').match(/(\.[a-zA-Z0-9]+)$/);
  const ext = extMatch ? extMatch[1].toLowerCase() : '';
  const safeBase = (file.originalname || 'file')
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60) || 'file';

  return new Promise((resolve, reject) => {
    const options = {
      folder,
      resource_type: resourceType,
      filename_override: file.originalname,
      use_filename: true,
      unique_filename: true,
    };

    if (isDoc && ext) {
      // Preserve file extension in raw public_id so Cloudinary serves the exact document format
      options.public_id = `${safeBase}_${Date.now()}${ext}`;
      options.unique_filename = false;
    }

    if (!isDoc && file.mimetype !== 'image/svg+xml') {
      options.transformation = [{ quality: 'auto', fetch_format: 'auto' }];
    }

    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) {
        return reject(new ApiError(502, `Cloudinary upload failed: ${error.message}`));
      }
      return resolve(result);
    });

    stream.end(file.buffer);
  });
};

export const createMediaRecord = async ({ file, uploadResult, folder, title, altText, adminId }) => {
  const extFromName = (file.originalname || '').split('.').pop()?.toLowerCase() || '';
  const media = await Media.create({
    title: title || file.originalname.replace(/\.[^/.]+$/, ''),
    originalName: file.originalname,
    url: uploadResult.secure_url,
    publicId: uploadResult.public_id,
    resourceType: uploadResult.resource_type || 'image',
    format: uploadResult.format || extFromName,
    bytes: uploadResult.bytes || file.size || 0,
    width: uploadResult.width || null,
    height: uploadResult.height || null,
    folder: folder || 'portfolio',
    altText: altText || '',
    uploadedBy: adminId || null,
  });

  return media;
};

export const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  if (!publicId || !isCloudinaryConfigured()) return null;
  try {
    return await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (err) {
    console.error(`Failed to delete Cloudinary asset ${publicId}:`, err.message);
    return null;
  }
};

export const buildResponsiveImageUrl = (publicId, width = 800) => {
  if (!publicId || !isCloudinaryConfigured()) return '';
  return cloudinary.url(publicId, {
    secure: true,
    width,
    crop: 'limit',
    quality: 'auto',
    fetch_format: 'auto',
  });
};

export const syncMediaUsage = async (mediaId, usage, action = 'add') => {
  if (!mediaId) return;
  try {
    if (action === 'add') {
      await Media.findByIdAndUpdate(mediaId, {
        $addToSet: { usedIn: usage },
      });
    } else if (action === 'remove') {
      await Media.findByIdAndUpdate(mediaId, {
        $pull: { usedIn: usage },
      });
    }
  } catch (err) {
    console.error('Failed to sync media usage:', err.message);
  }
};

export const cleanupUnusedMediaByPublicId = async (publicId, resourceType = 'image') => {
  if (!publicId) return;
  const media = await Media.findOne({ publicId });
  if (!media) {
    await deleteFromCloudinary(publicId, resourceType);
    return;
  }
  if (!media.usedIn || media.usedIn.length === 0) {
    await deleteFromCloudinary(media.publicId, media.resourceType);
    await media.deleteOne();
  }
};
