"use client";

import { useState } from "react";
import { ImageUpload } from "@/components/ImageUpload/client";

type RoomImageUploadProps = {
  hotelId: string;
};

export function RoomImageUpload({ hotelId }: RoomImageUploadProps) {
  const [images, setImages] = useState<string[]>([]);

  const onChangeFiles = (files: string[]) => {
    setImages(files);

    // Update the hidden input value
    const hiddenInput = document.getElementById("imageUrl") as HTMLInputElement;
    if (hiddenInput) {
      hiddenInput.value = JSON.stringify(files);
    }
  };

  return (
    <div className="flex-1 rounded-md">
      <ImageUpload
        variant="large"
        folder={`hotel_${hotelId}/rooms`}
        maxFiles={10}
        onChange={onChangeFiles}
        initialFiles={images}
        className="h-full pb-2"
      />
      <input type="hidden" name="imageUrl" id="imageUrl" />
    </div>
  );
}
