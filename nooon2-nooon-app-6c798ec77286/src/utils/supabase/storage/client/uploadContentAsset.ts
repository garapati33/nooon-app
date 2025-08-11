import { createClient } from "@/utils/supabase/client";
import {
  CONTENT_ASSETS_BUCKET,
  MAX_FILE_SIZE,
  SUPPORTED_IMAGE_TYPES,
  SUPPORTED_VIDEO_TYPES,
} from "../constants";

export interface UploadContentAssetResult {
  success: boolean;
  data?: {
    url: string;
    path: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    resolution?: string;
    duration?: number;
  };
  error?: string;
}

export async function uploadContentAsset(
  file: File,
  dealId: string,
  userId: string,
): Promise<UploadContentAssetResult> {
  try {
    // Validate file type
    if (
      !SUPPORTED_IMAGE_TYPES.includes(file.type as any) &&
      !SUPPORTED_VIDEO_TYPES.includes(file.type as any)
    ) {
      return {
        success: false,
        error:
          "Unsupported file type. Please upload JPEG, PNG, WebP images or MP4, MOV videos.",
      };
    }

    const supabase = createClient();

    // Generate unique file name
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `${userId}/deals/${dealId}/${fileName}`;

    // Upload file to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(CONTENT_ASSETS_BUCKET)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return {
        success: false,
        error: "Failed to upload file. Please try again.",
      };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(CONTENT_ASSETS_BUCKET)
      .getPublicUrl(filePath);

    // Extract metadata
    const metadata = await extractFileMetadata(file);

    return {
      success: true,
      data: {
        url: urlData.publicUrl,
        path: filePath,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        ...metadata,
      },
    };
  } catch (error) {
    console.error("Upload content asset error:", error);
    return {
      success: false,
      error: "An unexpected error occurred during upload.",
    };
  }
}

async function extractFileMetadata(file: File): Promise<{
  resolution?: string;
  duration?: number;
}> {
  return new Promise((resolve) => {
    if (file.type.startsWith("image/")) {
      const img = new Image();
      img.onload = () => {
        resolve({
          resolution: `${img.naturalWidth}x${img.naturalHeight}`,
        });
        URL.revokeObjectURL(img.src);
      };
      img.onerror = () => resolve({});
      img.src = URL.createObjectURL(file);
    } else if (file.type.startsWith("video/")) {
      const video = document.createElement("video");
      video.onloadedmetadata = () => {
        resolve({
          resolution: `${video.videoWidth}x${video.videoHeight}`,
          duration: Math.round(video.duration),
        });
        URL.revokeObjectURL(video.src);
      };
      video.onerror = () => resolve({});
      video.src = URL.createObjectURL(file);
    } else {
      resolve({});
    }
  });
}
