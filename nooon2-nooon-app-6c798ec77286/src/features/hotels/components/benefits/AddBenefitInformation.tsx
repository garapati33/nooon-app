"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { predefinedBenefits } from "@/lib/constants/predefinedBenefits";
import { cn } from "@/lib/common/utils";
import Image from "@/components/image";

type OnClick = (values: {
  img: string;
  label: string;
  description: string;
  price: number;
}) => void;

type RoundImageProps = {
  img: string;
  label: string;
  description: string;
  price: number;
  onClick: OnClick;
  isEditing: boolean;
};

function RoundImage({
  label,
  img,
  description,
  price,
  onClick,
  isEditing,
}: RoundImageProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        isEditing ? "cursor-not-allowed" : "cursor-pointer",
      )}
      onClick={() => !isEditing && onClick({ label, img, description, price })}
    >
      <div className="relative size-32 overflow-hidden rounded-full">
        <Image
          src={img}
          alt={label}
          fill
          className="object-cover"
          fromPublicFolder
        />
      </div>
      <p className="text-center font-semibold">{label}</p>
    </div>
  );
}

type Props = {
  setPredefinedBenefit: OnClick;
  isEditing: boolean;
};

export default function AddBenefitInformation({
  setPredefinedBenefit,
  isEditing,
}: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Here&apos;s a few ideas to get started:</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-6">
          {predefinedBenefits.map((benefit) => (
            <RoundImage
              {...benefit}
              key={benefit.label}
              onClick={setPredefinedBenefit}
              isEditing={isEditing}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
