import { LicenseType } from "@prisma/client";
import { z } from "zod";
import {
  MAX_FILE_SIZE,
  SUPPORTED_IMAGE_TYPES,
  SUPPORTED_VIDEO_TYPES,
} from "@/utils/supabase/storage/constants";

// For file upload form - simplified validation
export const contentAssetUploadSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => file.size > 0, "File is required")
    .refine((file) => {
      const isImage = SUPPORTED_IMAGE_TYPES.includes(file.type as any);
      const isVideo = SUPPORTED_VIDEO_TYPES.includes(file.type as any);
      return isImage || isVideo;
    }, "File must be a supported image (JPEG, PNG, WebP) or video (MP4, MOV) format")
    .refine(
      (file) => {
        const isImage = SUPPORTED_IMAGE_TYPES.includes(file.type as any);
        const isVideo = SUPPORTED_VIDEO_TYPES.includes(file.type as any);

        if (isImage) {
          return file.size <= MAX_FILE_SIZE.IMAGE;
        } else if (isVideo) {
          return file.size <= MAX_FILE_SIZE.VIDEO;
        }
        return false;
      },
      `File size too large. Images must be under ${MAX_FILE_SIZE.IMAGE / (1024 * 1024)}MB, videos must be under ${MAX_FILE_SIZE.VIDEO / (1024 * 1024)}MB`,
    ),
  price: z.number().min(0.01, "Price must be greater than 0"),
  licenseType: z.nativeEnum(LicenseType),
});

// For server-side processing after upload
export const contentAssetCreateSchema = z.object({
  type: z.string().refine((val) => val === "image" || val === "video", {
    message: "Type must be either 'image' or 'video'",
  }),
  url: z.string().url("Please provide a valid URL"),
  fileName: z.string().min(1, "File name is required"),
  fileSize: z.number().min(1, "File size is required"),
  mimeType: z.string().min(1, "MIME type is required"),
  resolution: z.string().optional(),
  duration: z.number().optional(),
  price: z.number().min(0.01, "Price must be greater than 0"),
  licenseType: z.nativeEnum(LicenseType),
});

export const uploadContentAssetsSchema = z.object({
  assets: z
    .array(contentAssetUploadSchema)
    .min(1, "At least one asset is required"),
});
