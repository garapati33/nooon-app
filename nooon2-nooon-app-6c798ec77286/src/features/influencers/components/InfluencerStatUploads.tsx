"use client";

import { useState } from "react";
import { useServerAction } from "zsa-react";
import { uploadInfluencerStats } from "@/actions/campaign/influencerCampaignActions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ImageUpload } from "@/components/ImageUpload/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Props = {
  dealId: string;
  initialImages: string[];
  imageFolder: string;
};

export function InfluencerStatUploads({
  dealId,
  initialImages,
  imageFolder,
}: Props) {
  const [images, setImages] = useState<string[]>([]);

  const { execute, isPending } = useServerAction(uploadInfluencerStats, {
    onSuccess: () => {
      return toast.success("Successfully updated images");
    },
    onError: () => {
      return toast.error("Failed to update images");
    },
  });

  const onSave = () => {
    execute({ dealId, imageUrls: images });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload images</CardTitle>
        <CardDescription>
          Upload screenshots displaying all key metrics of your posts related to
          this campaign. Check out our guide here:{" "}
          <a
            href="https://www.nooon.life/influencer-guide"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://www.nooon.life/influencer-guide
          </a>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <ImageUpload
          variant="large"
          folder={imageFolder}
          onChange={setImages}
          initialFiles={initialImages}
        />
        {images.length > 0 && (
          <Button
            className="w-36 gap-2 bg-primary"
            disabled={isPending}
            onClick={onSave}
          >
            Save
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
