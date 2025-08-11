"use client";
import React from "react";
import Image from "@/components/image";
import { HotelRoomForm } from "@/features/hotels/components/rooms/HotelRoomForm";
import { useSearchParams } from "next/navigation";

export default function RoomOnboarding({
  params: { hotelId },
}: {
  params: { hotelId: string };
}) {
  const searchParams = useSearchParams();
  const isOnboarding = searchParams?.get("isOnboarding") === "true";

  return (
    <div className="h-full w-full bg-card p-12">
      <Image
        src="/1nooon-logo-white.png"
        fromPublicFolder
        className="mx-auto"
        width={140}
        height={25}
        alt="Nooon Life Logo"
      />
      <div className="mx-auto mt-9 max-w-[1320px] space-y-4 rounded-2xl bg-white px-4 py-16 md:px-24">
        <HotelRoomForm hotelId={hotelId} isOnboarding={isOnboarding} />
      </div>
    </div>
  );
}
