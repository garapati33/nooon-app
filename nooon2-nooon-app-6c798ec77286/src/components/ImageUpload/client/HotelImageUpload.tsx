"use client";

import { useState } from "react";
import { ImageUpload } from "@/components/ImageUpload/client";

type HotelImageUploadProps = {
  hotelId: string;
};

export function HotelImageUpload({ hotelId }: HotelImageUploadProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const onChangeFiles = (files: string[]) => {
    const url = files.length > 0 ? files[0] : null;
    setImageUrl(url);

    // Update the hidden input value
    const hiddenInput = document.getElementById("imageUrl") as HTMLInputElement;
    if (hiddenInput) {
      hiddenInput.value = url || "";
    }
  };

  return (
    <div>
      <ImageUpload
        variant="small"
        label="Hotel Image"
        folder={`hotel_${hotelId}`}
        maxFiles={1}
        onChange={onChangeFiles}
        initialFiles={imageUrl}
      />
      <input type="hidden" name="imageUrl" id="imageUrl" />
    </div>
  );
}
