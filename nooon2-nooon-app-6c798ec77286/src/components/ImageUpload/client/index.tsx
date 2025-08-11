import { ImageUploadSmall } from "./ImageUploadSmall";
import { ImageUploadLarge } from "./ImageUploadLarge";

export type Props = {
  label?: string;
  className?: string;
  folder: string;
  maxFiles?: number;
  onChange: (files: string[]) => void;
  initialFiles?: string | string[] | null;
};

export function ImageUpload(props: Props & { variant: "small" | "large" }) {
  const { variant, ...rest } = props;
  if (props.variant === "small") {
    return <ImageUploadSmall {...rest} />;
  } else if (props.variant === "large") {
    return <ImageUploadLarge {...rest} />;
  }

  console.warn("Invalid variant provided for ImageUpload component");
  return null;
}
