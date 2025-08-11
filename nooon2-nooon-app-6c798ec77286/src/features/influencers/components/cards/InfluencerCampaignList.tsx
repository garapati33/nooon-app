"use client";

import { useState } from "react";
import useInfiniteScroll from "react-infinite-scroll-hook";
import { listAvailableCampaignsForInfluencer } from "@/actions/campaign/influencerCampaignActions";
import { InfluencerCampaignCard } from "@/features/influencers/components/cards/InfluencerCampaignCard";
import { DealStatus } from "@prisma/client";
import PullToRefresh from "react-simple-pull-to-refresh";
import { TextSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function CampaignList({
  initialCampaigns,
  query,
  status,
}: {
  initialCampaigns: any[];
  query: string;
  status: DealStatus | undefined;
}) {
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  async function fetchMoreCampaigns() {
    if (isLoading) return;

    setIsLoading(true);
    const nextPage = currentPage + 1;
    const [newCampaigns] = await listAvailableCampaignsForInfluencer({
      query,
      status,
      currentPage: nextPage,
    });

    if (newCampaigns && newCampaigns?.length > 0) {
      setCampaigns((prev) => [...prev, ...newCampaigns]);
      setCurrentPage(nextPage);
    } else {
      setHasMore(false);
    }

    setIsLoading(false);
  }

  const [sentryRef] = useInfiniteScroll({
    loading: isLoading,
    hasNextPage: hasMore,
    onLoadMore: fetchMoreCampaigns,
    rootMargin: "100px",
  });

  return (
    <PullToRefresh onRefresh={fetchMoreCampaigns} pullingContent={<></>}>
      <div className="flex flex-col gap-3 sm:gap-4">
        {campaigns.length === 0 && (
          <div className="mt-8 flex min-h-32 flex-col items-center justify-center gap-3 px-4 sm:mt-16 sm:min-h-40 sm:gap-4">
            <TextSearch size={40} className="text-gray-500 sm:hidden" />
            <TextSearch size={50} className="hidden text-gray-500 sm:block" />
            <p className="max-w-md text-center text-sm text-gray-500 sm:text-lg lg:text-xl">
              Uh-oh! You don&apos;t have any deals right now. Please check back
              later
            </p>
            <Button
              variant={"secondary"}
              className="mt-2 text-xs sm:mt-4 sm:text-sm"
            >
              <Link href="mailto:nooah@nooon.life">Contact Nooon!</Link>
            </Button>
          </div>
        )}
        {campaigns.map((campaign) => (
          <InfluencerCampaignCard key={campaign.id} campaign={campaign} />
        ))}

        {hasMore && (
          <div ref={sentryRef} className="text-center text-gray-500">
            {isLoading ? (
              // TODO: Add a spinner here
              <div className="p-3 text-sm sm:p-4 sm:text-base">
                Loading more campaigns...
              </div>
            ) : (
              <div className="p-3 text-sm sm:p-4 sm:text-base">
                Scroll down to load more
              </div>
            )}
          </div>
        )}
      </div>
    </PullToRefresh>
  );
}
