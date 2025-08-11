"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Image from "@/components/image";

type Props = {
  images: string[];
  userType: "WORKER" | "INFLUENCER";
};

export function InfluencerUploadedContent({ images, userType }: Props) {
  const openImage = (image: string) => {
    window.open(image, "_blank");
  };

  return (
    <Card>
      {userType === "WORKER" && (
        <CardHeader>
          <CardTitle>Content uploaded by the influencer</CardTitle>
          {images.length === 0 ? (
            <CardDescription>
              No images uploaded by the influencer
            </CardDescription>
          ) : (
            <CardDescription>Click image to open it</CardDescription>
          )}
        </CardHeader>
      )}
      {userType === "INFLUENCER" && (
        <CardHeader>
          <CardTitle>Uploaded content</CardTitle>
          {images.length === 0 ? (
            <CardDescription>No images uploaded</CardDescription>
          ) : (
            <CardDescription>Click image to open it</CardDescription>
          )}
        </CardHeader>
      )}
      <CardContent className="flex flex-row flex-wrap gap-4">
        {images.map((image) => (
          <div
            className="h-80 w-44 cursor-pointer overflow-hidden rounded-md"
            key={image}
          >
            <Image
              src={image}
              alt="Image"
              fill
              onClick={openImage}
              objectFit="contain"
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
