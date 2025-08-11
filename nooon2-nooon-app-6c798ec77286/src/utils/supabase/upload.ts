import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_ADMIN_KEY!;

// Use service role key for server-side operations
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export interface FileUploadResult {
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  type: "image" | "video";
  resolution?: string;
  duration?: number;
  storagePath: string; // Store the internal path for later URL generation
}

export async function uploadContentAsset(
  file: File,
  dealId: string,
): Promise<FileUploadResult> {
  // Validate file type and size on server side
  const isImage = file.type.startsWith("image/");
  const isVideo = file.type.startsWith("video/");

  if (!isImage && !isVideo) {
    throw new Error(
      "Unsupported file type. Only images (JPEG, PNG, WebP) and videos (MP4, MOV) are allowed.",
    );
  }

  const maxSize = isImage ? 100 * 1024 * 1024 : 2 * 1024 * 1024 * 1024; // 100MB for images, 2GB for videos
  if (file.size > maxSize) {
    const maxSizeMB = maxSize / (1024 * 1024);
    const fileSizeMB = (file.size / (1024 * 1024)).toFixed(1);
    throw new Error(
      `File too large. ${isImage ? "Images" : "Videos"} must be under ${maxSizeMB}MB. Your file is ${fileSizeMB}MB.`,
    );
  }

  // Generate unique file name with better organization
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2);
  const fileExtension = file.name.split(".").pop();
  const storagePath = `deals/${dealId}/${timestamp}_${randomSuffix}.${fileExtension}`;

  // Upload to Supabase storage (private bucket)
  const { data, error } = await supabase.storage
    .from("content-assets")
    .upload(storagePath, file, {
      cacheControl: "3600", // Cache for 1 hour
      upsert: false, // Don't overwrite existing files
    });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  // Generate initial signed URL (shorter expiry for preview)
  const { data: urlData, error: urlError } = await supabase.storage
    .from("content-assets")
    .createSignedUrl(storagePath, 24 * 60 * 60); // 24 hours for preview

  if (urlError) {
    throw new Error(`Failed to create signed URL: ${urlError.message}`);
  }

  return {
    url: urlData.signedUrl,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
    type: file.type.startsWith("image/") ? "image" : "video",
    storagePath: storagePath, // Store this for generating purchase URLs later
    // For now, we'll skip complex metadata extraction
    // This can be enhanced later with proper server-side image/video processing
    resolution: undefined,
    duration: undefined,
  };
}

/**
 * Generate a signed URL for purchased content with custom expiry
 */
export async function generatePurchaseUrl(
  storagePath: string,
  expiryHours: number = 24 * 7, // Default 1 week
): Promise<string> {
  const { data, error } = await supabase.storage
    .from("content-assets")
    .createSignedUrl(storagePath, expiryHours * 60 * 60);

  if (error) {
    throw new Error(`Failed to create purchase URL: ${error.message}`);
  }

  return data.signedUrl;
}

/**
 * Generate a fresh preview URL for content browsing
 */
export async function generatePreviewUrl(storagePath: string): Promise<string> {
  return generatePurchaseUrl(storagePath, 24); // 24 hours for preview
}

/**
 * Generate a long-term access URL for purchased content
 */
export async function generateLongTermUrl(
  storagePath: string,
): Promise<string> {
  return generatePurchaseUrl(storagePath, 24 * 30); // 30 days for purchased content
}

export async function deleteContentAsset(storagePath: string): Promise<void> {
  const { error } = await supabase.storage
    .from("content-assets")
    .remove([storagePath]);

  if (error) {
    throw new Error(`Delete failed: ${error.message}`);
  }
}
