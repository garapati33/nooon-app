"use client";

import { useEffect, useState, useMemo } from "react";
import { getSignedUrls } from "@/utils/supabase/storage/client/getSignedUrls";
import { cn } from "@/lib/common/utils";

type Props = {
  height?: number;
  width?: number;
  alt?: string;
  fill?: boolean;
  src: string;
  className?: string;
  fromPublicFolder?: boolean; // Indicates if the image from the public folder --> no signed URL needed
  objectFit?: "contain" | "cover";
  onClick?: (url: string) => void;
};

export default function Image({
  height,
  width,
  src,
  fill,
  fromPublicFolder = false,
  className,
  objectFit = "cover",
  onClick,
  ...props
}: Props) {
  const hasValidUrl = useMemo(() => {
    if (fromPublicFolder || src.includes("/benefit-images/")) return true;
    return !!src.match(/(https:\/\/|http:\/\/)/);
  }, [src, fromPublicFolder]);

  const [loaded, setLoaded] = useState<boolean>(hasValidUrl);

  const [imageUrl, setImageUrl] = useState<string | null>(
    hasValidUrl ? src : null,
  );

  useEffect(() => {
    // If the URL is not valid, we need to get a signed URL
    const getImageUrl = async (url: string) => {
      const options =
        width && height
          ? { transform: { width: 2 * width, height: 2 * height } }
          : {};
      const signedUrls = await getSignedUrls(src, options);
      setImageUrl(signedUrls[0]?.signedUrl || null);
    };
    if (!hasValidUrl) {
      getImageUrl(src);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, hasValidUrl]);

  const containerStyle = useMemo(() => {
    return width && height ? { width, height } : {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fill, width, height]);

  return (
    <div
      className={cn(
        !loaded && "rounded-md bg-muted",
        "overflow-hidden",
        className,
        fill && "size-full",
      )}
      style={containerStyle}
    >
      {imageUrl && (
        // eslint-disable-next-line
        <img
          src={imageUrl}
          onLoad={() => setLoaded(true)}
          width={width}
          height={height}
          className={cn(
            objectFit === "contain" ? "object-contain" : "object-cover",
            !loaded && "hidden",
            "size-full",
          )}
          onClick={() => onClick?.(imageUrl)}
          {...props}
        />
      )}
    </div>
  );
}
