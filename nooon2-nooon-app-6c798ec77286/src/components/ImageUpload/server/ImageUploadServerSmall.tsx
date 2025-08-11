import { cn } from "@/lib/common/utils";
import { ImageIcon } from "lucide-react";
import Image from "next/image";

type Props = {
  label?: string;
  className?: string;
  folder: string;
  maxFiles?: number;
  initialFiles?: string | string[] | null;
  name?: string;
};

export function ImageUploadServerSmall({
  label,
  className,
  folder,
  maxFiles = 1,
  initialFiles,
  name = "imageUrl",
}: Props) {
  const files = Array.isArray(initialFiles)
    ? initialFiles
    : initialFiles
      ? [initialFiles]
      : [];

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center gap-2">
        <input
          type="file"
          name={name}
          accept="image/*"
          className="hidden"
          id={`image-upload-${folder}`}
          multiple={maxFiles > 1}
        />
        <label
          htmlFor={`image-upload-${folder}`}
          className="relative flex h-[160px] w-[160px] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100"
        >
          {files.length > 0 ? (
            <Image
              src={files[0]}
              alt="Uploaded image"
              fill
              className="rounded-lg object-cover"
              sizes="160px"
              priority
            />
          ) : (
            <>
              <ImageIcon className="h-8 w-8 text-gray-400" />
              <span className="text-sm text-gray-500">
                {label || "Upload image"}
              </span>
            </>
          )}
        </label>
      </div>
      {files.map((file, index) => (
        <input
          key={index}
          type="hidden"
          name={`${name}-existing`}
          value={file}
        />
      ))}
    </div>
  );
}
