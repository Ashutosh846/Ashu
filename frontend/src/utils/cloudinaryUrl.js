/**
 * Enhances Cloudinary delivery URLs with responsive width and auto format/quality.
 * Non-Cloudinary URLs are returned unchanged.
 */
export const getOptimizedImageUrl = (url, width = 900) => {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }
  return url.replace('/upload/', `/upload/w_${width},c_limit,f_auto,q_auto/`);
};
