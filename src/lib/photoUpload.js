// Validation for optional word photos submitted with new_word contributions.
// Kept compact (~900 KB binary max = 1,250,000 base64 chars) since clients
// resize/compress photos before upload.
const ALLOWED_PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PHOTO_BASE64_CHARS = 1_250_000;

export function normalizePhotoMimeType(mimeType) {
  if (typeof mimeType !== 'string') return '';
  const base = mimeType.split(';')[0].trim().toLowerCase();
  return base === 'image/jpg' ? 'image/jpeg' : base;
}

export function validatePhotoFields(photoData, photoMimeType) {
  if (typeof photoData !== 'string' || photoData.length < 32) {
    return 'Invalid photo data';
  }
  if (photoData.length > MAX_PHOTO_BASE64_CHARS) {
    return 'Photo is too large (max ~900 KB)';
  }
  const mime = normalizePhotoMimeType(photoMimeType);
  if (!ALLOWED_PHOTO_TYPES.has(mime)) {
    return 'Photo must be a JPEG, PNG, or WebP image';
  }
  return null;
}
