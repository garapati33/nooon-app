"use client";

import { useMemo, useState } from "react";
import {
  ImageUp,
  LoaderCircle,
  CircleXIcon,
  ChevronRight,
  XIcon,
} from "lucide-react";
import Image from "@/components/image";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/common/utils";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselApi,
} from "@/components/ui/carousel";
import { FileUploader, FileInput } from "@/components/ui/file-input";
import { Props } from "./index";
import {
  useImageUpload,
  UploadState,
  FileObject,
} from "@/components/ImageUpload/useImageUpload";

function FileIcon({ uploadState }: { uploadState: FileObject["uploadState"] }) {
  if (uploadState === UploadState.UPLOADING) {
    return <LoaderCircle className="size-10 animate-spin stroke-gray-300" />;
  }
  if (uploadState === UploadState.ERROR) {
    return <CircleXIcon className="size-10 stroke-red-600" />;
  }
  return null;
}

function Content() {
  return (
    <div className="flex h-full w-full flex-col flex-wrap items-center justify-center space-y-4">
      <ImageUp className="mb-3 size-20 text-center text-gray-300" />
      <Button className="gap-2 rounded-full bg-primary" type="button">
        UPLOAD PHOTOS
        <ChevronRight size={20} color="white" />
      </Button>
    </div>
  );
}

export function ImageUploadLarge({
  label,
  folder,
  className = "",
  maxFiles = 5,
  onChange,
  initialFiles,
}: Props) {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();

  const onFileUploaded = (index: number) => {
    carouselApi?.scrollTo(index);
    setSelectedImage(index);
  };

  const { filesState, initialLoading, onFileChange, deleteFile } =
    useImageUpload(initialFiles, { folder, onChange, onFileUploaded });

  const fileUploaderState = useMemo(
    () => filesState.map(({ file }) => file),
    [filesState],
  );

  const onClickSmallCarousel = (index: number) => {
    carouselApi?.scrollTo(index);
    setSelectedImage(index);
  };

  const dropZoneConfig = {
    maxFiles: maxFiles,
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
        className="relative flex h-full flex-col rounded-lg border border-input bg-background p-2"
      >
        {(!filesState || filesState.length === 0) && (
          <FileInput className="p-6 fade-in-5">
            <div className="flex h-full w-full flex-col items-center justify-center">
              {initialLoading ? (
                <LoaderCircle className="h-10 w-10 animate-spin stroke-gray-300" />
              ) : (
                <Content />
              )}
            </div>
          </FileInput>
        )}
        {filesState && filesState.length > 0 && (
          <>
            <Carousel
              className="relative h-32 w-full sm:h-48 md:h-60 lg:h-80"
              setApi={setCarouselApi}
            >
              <CarouselPrevious
                className="absolute left-3 top-1/2 z-50 size-6 -translate-y-1/2 text-primary"
                type="button"
              />
              <CarouselContent className="ml-0 h-32 w-full sm:h-48 md:h-60 lg:h-80">
                {filesState.map(({ file, url, uploadState }) => (
                  <CarouselItem
                    key={file.name}
                    className="relative flex items-center justify-center"
                  >
                    <FileIcon uploadState={uploadState} />
                    {url && (
                      <Image
                        src={url}
                        alt={file.name}
                        fill
                        className="h-full w-full"
                        objectFit="contain"
                      />
                    )}
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselNext
                className="absolute right-3 top-1/2 z-50 size-6 -translate-y-1/2 text-primary"
                type="button"
              />
            </Carousel>

            <Carousel
              className="relative h-16 w-full px-4"
              opts={{ dragFree: true }}
            >
              <CarouselPrevious
                className="left-0 z-50 size-4 border-none text-primary"
                type="button"
              />
              <CarouselContent className="ml-0 h-16 w-full px-5">
                {filesState.map(({ file, url, uploadState }, index) => (
                  <CarouselItem
                    key={file.name}
                    className="h-16 basis-1/3 pl-0 lg:basis-1/5"
                  >
                    <div
                      className={cn(
                        "relative flex h-16 items-center justify-center overflow-hidden bg-gray-200",
                        index !== selectedImage && "opacity-50",
                      )}
                      onClick={() => onClickSmallCarousel(index)}
                    >
                      <FileIcon uploadState={uploadState} />
                      {url && (
                        <>
                          <Image
                            src={url}
                            alt={file.name}
                            fill
                            className="h-16 w-32"
                            objectFit="contain"
                          />
                          <div
                            className="absolute right-1 top-1 cursor-pointer rounded-full bg-white p-[2px] hover:bg-gray-100"
                            onClick={() => deleteFile(file.name)}
                          >
                            <XIcon className="size-4 text-primary" />
                          </div>
                        </>
                      )}
                    </div>
                  </CarouselItem>
                ))}

                <CarouselItem className="h-16 basis-1/3 pl-0 lg:basis-1/5">
                  <FileInput className="flex h-16 flex-col items-center justify-center rounded-none bg-gray-200 lg:gap-1">
                    <ImageUp className="size-6 text-center text-gray-400" />
                    <p className="text-center text-xs font-semibold text-primary">
                      UPLOAD PHOTOS
                    </p>
                  </FileInput>
                </CarouselItem>
              </CarouselContent>
              <CarouselNext
                className="right-0 z-50 size-4 border-none text-primary"
                type="button"
              />
            </Carousel>
          </>
        )}
      </FileUploader>
    </div>
  );
}
