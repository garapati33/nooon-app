import { Badge } from "@/components/ui/badge";
import { capitalize } from "@/lib/common/capitalize";
import { Campaign, Deal, Hotel } from "@prisma/client";
import { CalendarIcon, HotelIcon } from "lucide-react";
import Link from "next/link";

export function InfluencerCampaignCard({
  campaign,
}: {
  campaign: Campaign & { hotel: Hotel; deals: Deal[] };
}) {

  return (
    <Link
      key={campaign.id}
      href={`/dashboard/influencer/deals/${campaign.id}`}
      draggable={false}
    >
      {/* influencers only care 'created' deal status of the campaign => after created and acted upon deal becomes 'proposed' */}
      <div
        className={`flex w-full flex-col gap-3 rounded-lg border border-gray-200 p-3 shadow-sm transition hover:shadow-md sm:gap-4 sm:p-4 lg:p-5 ${campaign.deals[0].status === "CREATED" ? "bg-red-100 hover:bg-red-200" : "bg-white"}`}
      >
        {/* Campaign Details */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="line-clamp-2 text-sm font-semibold text-gray-900 sm:text-base lg:text-lg">
              {campaign.name}
            </h1>
            <div className="mt-1 flex items-center gap-2 text-xs text-gray-600 sm:text-sm">
              <HotelIcon className="h-3 w-3 flex-shrink-0 text-gray-500 sm:h-4 sm:w-4" />
              <span className="truncate">{campaign.hotel.name}</span>
            </div>
          </div>

          {/* Status Badge */}
          <div className="flex-shrink-0 self-start">
            <Badge>
              {campaign.deals.length > 1
                ? "Available"
                : capitalize(campaign.deals[0].status.toLowerCase())}
            </Badge>
          </div>
        </div>

        {/* Date Range */}
        <div className="flex flex-col gap-2 border-t pt-2 text-xs text-gray-500 sm:flex-row sm:items-center sm:gap-4 sm:pt-3 sm:text-sm">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <CalendarIcon className="h-3 w-3 flex-shrink-0 text-gray-500 sm:h-4 sm:w-4" />
            <span className="truncate">
              {campaign.booking_window_from.toDateString()}
            </span>
          </div>
          <span className="hidden text-gray-400 sm:inline">—</span>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <CalendarIcon className="h-3 w-3 flex-shrink-0 text-gray-500 sm:hidden sm:h-4 sm:w-4" />
            <span className="truncate">
              {campaign.booking_window_to.toDateString()}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
