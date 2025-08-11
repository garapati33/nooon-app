export const BUCKET_NAME = "nooon-files";
export const CONTENT_ASSETS_BUCKET = "content-assets";

// File size limits
export const MAX_FILE_SIZE = {
  IMAGE: 100 * 1024 * 1024, // 100MB for high-quality images
  VIDEO: 2 * 1024 * 1024 * 1024, // 2GB for high-quality videos
} as const;

// Supported file types
export const SUPPORTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
] as const;

export const SUPPORTED_VIDEO_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/mov",
] as const;

export const SUPPORTED_FILE_TYPES = [
  ...SUPPORTED_IMAGE_TYPES,
  ...SUPPORTED_VIDEO_TYPES,
] as const;
