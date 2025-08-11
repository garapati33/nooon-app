"use client";
import { useState, useEffect } from "react";
import { NudgeBanner } from "@/components/NudgeBanner";

export function NudgeBannerClient({ hotelId }: { hotelId: string }) {
  const [nudge, setNudge] = useState<{
    shouldNudge: boolean;
    message?: string;
    actionText?: string;
    actionHref?: string;
  }>({ shouldNudge: false });

  // useEffect(() => {
  //   fetch(`/api/nudge-status?hotelId=${hotelId}`)
  //     .then((res) => res.json())
  //     .then((data) => {
  //       setNudge(data);
  //     });
  // }, [hotelId]);

  if (!nudge.shouldNudge) return null;

  return (
    <NudgeBanner
      message={nudge.message || ""}
      actionText={nudge.actionText || ""}
      actionHref={nudge.actionHref || "#"}
    />
  );
}
