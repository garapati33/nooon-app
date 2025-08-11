"use client";

import { createClient } from "../../client";
import { BUCKET_NAME } from "../constants";

type UploadImageResponse = {
  success: boolean;
  fileName: string;
  signedUrl?: string;
};

export async function uploadFile(
  file: File,
  folder: string,
): Promise<UploadImageResponse> {
  const supabase = createClient();

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(`${folder}/${file.name}`, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    console.error(error);
    return { success: false, fileName: file.name };
  }

  const { data: signedUrlData, error: signedUrlError } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(`${folder}/${file.name}`, 30 * 60); // Expires in 30 minutes

  return {
    success: !signedUrlError,
    signedUrl: signedUrlData?.signedUrl,
    fileName: file.name,
  };
}
