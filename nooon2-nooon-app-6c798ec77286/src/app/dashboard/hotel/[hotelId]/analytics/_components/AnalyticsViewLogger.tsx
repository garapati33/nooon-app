"use client";
import { useEffect } from "react";

export default function AnalyticsViewLogger({
  campaigns,
  userId,
}: {
  campaigns: any[];
  userId: string;
}) {
  useEffect(() => {
    if (!userId || !campaigns) return;
    campaigns.forEach((campaign) => {
      const hasAnalytics = campaign.deals?.some(
        (deal: { instaContents: any[] }) =>
          deal.instaContents?.some(
            (content) => content.InstaContentInsightHistory?.length > 0,
          ),
      );
      if (hasAnalytics) {
        fetch("/api/analytics/view-log", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, campaignId: campaign.id }),
        });
      }
    });
  }, [userId, campaigns]);

  return null;
}
