"use client";

import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/common/utils";
import React from "react";

export function UpdateAnalyticsButton({ hotelId }: { hotelId: string }) {
  const [isUpdating, setIsUpdating] = React.useState(false);

  const handleUpdateAnalytics = async () => {
    setIsUpdating(true);
    try {
      const response = await fetch("/api/analytics/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ hotelId }),
      });

      if (!response.ok) {
        throw new Error("Failed to update analytics");
      }

      toast.success("Analytics data has been updated");

      // Refresh the page to show new data
      window.location.reload();
    } catch (error) {
      toast.error("Failed to update analytics data");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Button
      onClick={handleUpdateAnalytics}
      disabled={isUpdating}
      variant="outline"
      size="sm"
      className="gap-2"
    >
      <RefreshCw className={cn("h-4 w-4", isUpdating && "animate-spin")} />
      {isUpdating ? "Updating..." : "Update Analytics"}
    </Button>
  );
}
