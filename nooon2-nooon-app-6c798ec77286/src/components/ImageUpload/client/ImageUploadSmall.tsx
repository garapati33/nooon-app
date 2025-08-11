"use client";

import { useMemo } from "react";
import { LoaderCircle, PlusIcon, XIcon } from "lucide-react";
import Image from "@/components/image";
import { FileUploader, FileInput } from "@/components/ui/file-input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/common/utils";
import { Props } from "./index";
import { useImageUpload } from "@/components/ImageUpload/useImageUpload";

function Content({ numberOfFiles }: { numberOfFiles: number }) {
  if (numberOfFiles === 0) {
    return (
      <div className="flex size-36 flex-col items-center justify-center rounded-full bg-gray-200">
        <PlusIcon className="size-10 stroke-primary stroke-[4px]" />
        <p className="w-24 text-center font-semibold text-gray-500">
          ADD PHOTO
        </p>
      </div>
    );
  }

  return null;
}

export function ImageUploadSmall({
  label,
  folder,
  className = "",
  onChange,
  initialFiles,
}: Props) {
  const { filesState, initialLoading, onFileChange } = useImageUpload(
    initialFiles,
    { folder, onChange },
  );

  const fileUploaderState = useMemo(
    () => filesState.map(({ file }) => file),
    [filesState],
  );

  const dropZoneConfig = {
    maxFiles: 1,
    maxSize: 1024 * 1024 * 4,
    multiple: true,
    accept: { "image/*": [".png", ".jpg", ".jpeg"] },
  };

  return (
    <div className={cn("space-y-2", className)}>
      {!!label && <Label>{label}</Label>}
      <FileUploader
        value={fileUploaderState}
        onValueChange={onFileChange}
        dropzoneOptions={dropZoneConfig}
        className="relative w-36 overflow-visible border-none"
      >
        <FileInput
          className={cn("fade-in-5", filesState.length === 1 && "h-0")}
        >
          <div className="flex h-full w-full flex-col items-center justify-center">
            {initialLoading ? (
              <LoaderCircle className="h-10 w-10 animate-spin stroke-gray-300" />
            ) : (
              <Content numberOfFiles={filesState.length} />
            )}
          </div>
        </FileInput>

        {/* Show image preview and delete button */}
        {filesState.length > 0 && (
          <>
            <div className="relative size-36 overflow-hidden rounded-full bg-gray-200">
              {filesState[0].url && (
                <Image
                  key={filesState[0].url}
                  src={filesState[0].url || ""}
                  alt={filesState[0].url || ""}
                  fill
                  className="object-cover"
                />
              )}
            </div>
            <div
              className="absolute -right-1 -top-1 flex size-10 cursor-pointer items-center justify-center rounded-full bg-primary hover:bg-primary/80"
              onClick={() => onFileChange([])}
            >
              <XIcon className="text-white" />
            </div>
          </>
        )}
      </FileUploader>
    </div>
  );
}
