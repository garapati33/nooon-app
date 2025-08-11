"use client";

import { useState, useEffect } from "react";
import { uploadFile } from "@/utils/supabase/storage/client/upload";
import { deleteFiles } from "@/utils/supabase/storage/client/delete";
import { getSignedUrls } from "@/utils/supabase/storage/client/getSignedUrls";
import { toast } from "sonner";
import cuid from "cuid";

export enum UploadState {
  UPLOADING,
  DONE,
  ERROR,
}

export type FileObject = {
  url?: string;
  uploadState: UploadState;
  file: File;
};

function renameFile(originalFile: File, newName: string): File {
  // Get the file extension from name or type as backup
  const fileExtension =
    originalFile.name.split(".").pop() || originalFile.type.split("/").pop();
  return new File([originalFile], `${newName}.${fileExtension}`, {
    type: originalFile.type,
    lastModified: originalFile.lastModified,
  });
}

function getFilePath(fileName: string, folder: string) {
  if (fileName.startsWith(folder)) return fileName;
  return `${folder}/${fileName}`;
}

type Options = {
  folder: string;
  onChange: (files: string[]) => void;
  onFileUploaded?: (index: number) => void;
};

// Hook to handle image upload functionality and storing the state
export const useImageUpload = (
  initialFiles: string[] | string | null | undefined,
  { folder, onChange, onFileUploaded }: Options,
) => {
  const [filesState, setFilesState] = useState<FileObject[]>([]);
  const [initialLoading, setInitialLoading] = useState(!!initialFiles);

  // Initialize local state with the passed initial files by fetching the signed URLs
  useEffect(() => {
    setInitialFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFiles]);

  const setInitialFiles = async () => {
    if (!initialFiles) return;

    const initialFilesArray = Array.isArray(initialFiles)
      ? initialFiles
      : [initialFiles];

    const [uploadedImages, predefinedImages] = initialFilesArray.reduce<
      [string[], string[]]
    >(
      ([u, p], c) => {
        if (c.startsWith(folder)) {
          return [[...u, c], p];
        } else {
          return [u, [...p, c]];
        }
      },
      [[], []],
    );

    const urls = await getSignedUrls(uploadedImages);
    const initialFilesState = urls.map((file) => ({
      file: new File([], file.fileName || ""),
      uploadState: UploadState.DONE,
      url: file.signedUrl || "",
    }));
    const initialPredefinedFilesState = predefinedImages.map((file) => ({
      file: new File([], file || ""),
      uploadState: UploadState.DONE,
      url: file,
    }));
    setFilesState([...initialFilesState, ...initialPredefinedFilesState]);
    setInitialLoading(false);
  };
  // Initialize local state with the passed initial files by fetching the signed URLs
  useEffect(() => {
    setInitialFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const uploadFiles = async (
    files: File[],
    existingFilesState: FileObject[],
  ) => {
    // Upload files in parallel to Supabase
    const res = await Promise.all(
      files.map(async (file) => {
        return uploadFile(file, folder);
      }),
    );

    // Set local state based on the response
    const newFilesState = existingFilesState.map((f) => {
      const match = res.find((r) => r.fileName === f.file.name);
      if (match) {
        if (!match.success) {
          toast.error("Failed to upload the file. Try again");
          return null;
        }
        return {
          ...f,
          uploadState: match.success ? UploadState.DONE : UploadState.ERROR,
          url: match.signedUrl || "",
        };
      }
      return f;
    });

    // Remove files that failed to upload
    const filteredFilesState = newFilesState.filter((f) => f !== null);

    // Callback to parent component
    onChange(filteredFilesState.map((f) => getFilePath(f.file.name, folder)));
    onFileUploaded?.(filteredFilesState.length - 1);
    setFilesState(filteredFilesState);
  };

  const onFileChange = (files: File[] | null) => {
    if (files === null) return;

    // File removed
    if (files.length < filesState.length) {
      const newFilesState = filesState.filter((f) => {
        const res = files.some((file) => file.name === f.file.name);
        if (!res) {
          // Delete the file from the storage
          deleteFiles([f.file.name], folder);
        }
        return res;
      });
      // Callback to parent component
      onChange(newFilesState.map((f) => getFilePath(f.file.name, folder)));
      return setFilesState(newFilesState);
    }

    // Filter out files that were already uploaded
    const newFiles = files
      .filter((file) => {
        const isDuplicate = filesState.some((f) => f.file.name === file.name);
        return !isDuplicate;
      })
      .map((file) => renameFile(file, cuid()));

    // Update local state with new files
    const newFilesState: FileObject[] = newFiles.map((file) => ({
      file,
      uploadState: UploadState.UPLOADING,
    }));
    setFilesState([...filesState, ...newFilesState]);

    if (newFiles.length > 0) {
      uploadFiles(newFiles, [...filesState, ...newFilesState]);
    }
  };

  const deleteFile = async (fileName: string) => {
    const newFilesState = filesState.filter((f) => f.file.name !== fileName);
    setFilesState(newFilesState);
    deleteFiles([fileName], folder);
    onChange(newFilesState.map((f) => getFilePath(f.file.name, folder)));
  };

  return {
    filesState,
    initialLoading,
    deleteFile,
    onFileChange,
  };
};
