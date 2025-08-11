import { ImageUploadServerSmall } from "./ImageUploadServerSmall";
// import { ImageUploadServerLarge } from "./ImageUploadServerLarge";

export type ImageUploadServerProps = {
  label?: string;
  className?: string;
  folder: string;
  maxFiles?: number;
  initialFiles?: string | string[] | null;
  name?: string;
};

export function ImageUploadServer(
  props: ImageUploadServerProps & { variant: "small" | "large" },
) {
  const { variant, ...rest } = props;
  if (variant === "small") {
    return <ImageUploadServerSmall {...rest} />;
  } else if (variant === "large") {
    return <div>Large</div>;
  }

  console.warn("Invalid variant provided for ImageUploadServer component");
  return null;
}
