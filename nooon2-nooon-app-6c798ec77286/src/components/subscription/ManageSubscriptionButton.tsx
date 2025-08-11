"use client";

import { Button } from "@/components/ui/button";
import { createStripePortal } from "@/utils/stripe/server";
import { useRouter } from "next/navigation";

export function ManageSubscriptionButton({ hotelId }: { hotelId: string }) {
  const router = useRouter();

  const handlePortal = async () => {
    try {
      const url = await createStripePortal(
        `/dashboard/hotel/${hotelId}/subscription`,
      );
      if (url) {
        router.push(url as string);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Button onClick={handlePortal} variant="outline">
      Manage Subscription
    </Button>
  );
}
