"use client";
import { Button } from "@/components/ui/button";
import { syncWithStripe } from "@/utils/stripe/server";
import { useState } from "react";
import { toast } from "sonner";

export function SyncButton() {
  const [loading, setLoading] = useState(false);

  const handleSync = async () => {
    try {
      setLoading(true);
      await syncWithStripe();
      toast.success("Synced with Stripe successfully");
      setLoading(false);
    } catch (error) {
      toast.error("Failed to sync with Stripe");
      setLoading(false);
    }
  };

  return (
    <Button disabled={loading} onClick={handleSync}>
      Sync with Stripe
    </Button>
  );
}
