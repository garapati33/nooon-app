"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo } from "react";
import React from "react";

export default function AnalyticsChartFilters({
  campaigns,
}: {
  campaigns: any;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // Set default metrics if none are selected
  const defaultMetrics = useMemo(
    () => ["likes", "reach", "shares", "comments", "impressions", "saved"],
    [],
  ); // Empty dependency array since these values are static

  const selectedMetrics =
    searchParams.get("metrics")?.split(",") || defaultMetrics;

  // If there are no metrics in the URL when component mounts, set all metrics
  useEffect(() => {
    if (!searchParams.get("metrics")) {
      const params = new URLSearchParams(window.location.search);
      params.set("metrics", defaultMetrics.join(","));
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [defaultMetrics, router, searchParams]);

  const selectedPeriod = searchParams.get("period") || "7days";
  const selectedCampaign = searchParams.get("campaign") || "all";

  const updateMetricsInURL = (value: string[]) => {
    const params = new URLSearchParams(window.location.search);
    if (value.length) {
      params.set("metrics", value.join(","));
    } else {
      params.delete("metrics");
    }
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams);
      params.set(name, value);
      return params.toString();
    },
    [searchParams],
  );

  const updatePeriodInURL = (value: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("period", value);
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const updateCampaignURL = (value: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("campaign", value);
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="mt-4 flex flex-row items-center justify-between">
      <div className="flex flex-row items-center gap-4">
        <Select onValueChange={updateCampaignURL} value={selectedCampaign}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select Campaign" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Campaigns</SelectLabel>
              <SelectItem value="all">All Campaigns</SelectItem>
              {campaigns?.map((campaign: any) => (
                <SelectItem key={campaign.id} value={campaign.id}>
                  {campaign.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <ToggleGroup
          type="multiple"
          value={selectedMetrics}
          className=""
          style={{ marginRight: 10 }}
          onValueChange={updateMetricsInURL}
        >
          <ToggleGroupItem value="likes" aria-label="Toggle Likes">
            <Label>Likes</Label>
          </ToggleGroupItem>
          <ToggleGroupItem value="reach" aria-label="Toggle Reach">
            <Label>Reach</Label>
          </ToggleGroupItem>
          <ToggleGroupItem value="shares" aria-label="Toggle Shares">
            <Label>Shares</Label>
          </ToggleGroupItem>
          <ToggleGroupItem value="comments" aria-label="Toggle Comments">
            <Label>Comments</Label>
          </ToggleGroupItem>
          <ToggleGroupItem value="impressions" aria-label="Toggle Impressions">
            <Label>Impressions</Label>
          </ToggleGroupItem>
          <ToggleGroupItem value="saved" aria-label="Toggle Saved">
            <Label>Saved</Label>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <Select
        value={searchParams.get("period") || "7days"}
        onValueChange={(value) => {
          router.push(pathname + "?" + createQueryString("period", value));
        }}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Select period" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Period</SelectLabel>
            <SelectItem value="7days">Last 7 days (daily)</SelectItem>
            <SelectItem value="30days">Last 30 days (daily)</SelectItem>
            <SelectItem value="60days">Last 60 days (daily)</SelectItem>
            <SelectItem value="90days">Last 90 days (daily)</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
