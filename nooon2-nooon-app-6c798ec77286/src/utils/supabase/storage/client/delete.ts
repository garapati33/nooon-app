"use client";

import { createClient } from "../../client";
import { BUCKET_NAME } from "../constants";

export async function deleteFiles(
  fileNames: string[],
  folder: string,
): Promise<void> {
  const supabase = createClient();

  const files = fileNames.map((fileName) => `${folder}/${fileName}`);

  await supabase.storage.from(BUCKET_NAME).remove(files);

  return;
}
