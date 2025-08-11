"use client";

import { createClient } from "../../client";
import { BUCKET_NAME } from "../constants";

type GetSignedUrlResponse = {
  success: boolean;
  signedUrl?: string;
  fileName?: string;
};

export async function getSignedUrls(
  fileName: string | string[] | null | null[],
  options: {
    expiresInSeconds?: number;
    transform?: { width: number; height: number };
  } = {},
): Promise<GetSignedUrlResponse[]> {
  if (!fileName || (Array.isArray(fileName) && fileName.length === 0))
    return [];
  const supabase = createClient();

  const filePaths = Array.isArray(fileName) ? fileName : [fileName];

  const { expiresInSeconds, ...restOptions } = options;

  const images = await Promise.all(
    filePaths
      .filter((x) => x !== null)
      .map(async (filePath) => {
        const { data, error } = await supabase.storage
          .from(BUCKET_NAME)
          .createSignedUrl(
            filePath,
            expiresInSeconds || 30 * 60, // By default, expires in 30 minutes
            restOptions,
          );

        if (error) {
          return { success: false };
        }

        return {
          success: true,
          signedUrl: data?.signedUrl,
          fileName: filePath,
        };
      }),
  );

  return images;
}
