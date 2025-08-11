"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/common/utils";
import { RoomAmenities } from "@prisma/client";
import { hotelAmenities } from "@/features/hotels/utils/hotelAmenities";

export function RoomAmenitiesSelector() {
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  const toggleAmenity = (key: string) => {
    setSelectedAmenities((prev) => {
      const newAmenities = prev.includes(key)
        ? prev.filter((item) => item !== key)
        : [...prev, key];

      // Update hidden input
      const hiddenInput = document.getElementById(
        "amenities",
      ) as HTMLInputElement;
      if (hiddenInput) {
        hiddenInput.value = JSON.stringify(newAmenities);
      }

      return newAmenities;
    });
  };

  return (
    <div className="flex flex-wrap gap-2">
      <input type="hidden" name="amenities" id="amenities" />
      {Object.entries(hotelAmenities).map(([key, value]) => (
        <Button
          key={key}
          type="button"
          variant="outline"
          className={cn(
            "rounded-full font-normal",
            selectedAmenities.includes(key) && "bg-card text-white",
          )}
          onClick={() => toggleAmenity(key)}
        >
          {value}
        </Button>
      ))}
    </div>
  );
}
