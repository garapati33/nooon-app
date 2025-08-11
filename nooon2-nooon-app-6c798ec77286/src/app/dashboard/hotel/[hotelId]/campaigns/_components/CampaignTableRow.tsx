"use client";

import {
  ListHotelCampaignsType,
  checkCampaignHasDeals,
  updateCampaignStatus,
} from "@/actions/campaign/hotelCampaignActions";
import Image from "@/components/image";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import { capitalize } from "@/lib/common/capitalize";
import { format } from "date-fns";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useServerAction } from "zsa-react";
import { CopyIcon, Edit } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type CampaignTableRowProps = {
  campaign: ListHotelCampaignsType[0];
  hotelId: string;
  canCreate: boolean;
};

export function CampaignTableRow(props: CampaignTableRowProps) {
  const { campaign, hotelId, canCreate } = props;
  const router = useRouter();

  const [hasDeals, setHasDeals] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleRowClick = () => {
    if (campaign.status === "DRAFT") {
      router.push(`/dashboard/hotel/${hotelId}/campaigns/${campaign.id}/edit`)
    } else {
      router.push(`/dashboard/hotel/${hotelId}/campaigns/${campaign.id}`);
    }
  };

  useEffect(() => {
    const loadDealStatus = async () => {
      setIsLoading(true);
      try {
        const [result] = await checkCampaignHasDeals({
          campaignId: campaign.id,
          hotelId: hotelId,
        });
        setHasDeals(!!result);
      } catch (error) {
        console.error("Error checking for deals:", error);
        setHasDeals(false);
      } finally {
        setIsLoading(false);
      }
    };

    loadDealStatus();
  }, [campaign.id, hotelId]);

  const fromDate = format(new Date(campaign.booking_window_from), "dd.MM.yyyy");
  const toDate = format(new Date(campaign.booking_window_to), "dd.MM.yyyy");

  const { execute: executePublish, isPending } = useServerAction(
    updateCampaignStatus,
    {
      onSuccess: () => {
        return toast.success("Campaign published!");
      },
    },
  );

  return (
    <TableRow
      onClick={handleRowClick}
      style={{
        cursor: "pointer",
      }}
      className={
        campaign.status === "COMPLETED"
          ? "bg-gray-50"
          : campaign.status === "DRAFT"
            ? "bg-yellow-50 hover:bg-yellow-100"
            : campaign.status === "MATCHING"
              ? "bg-rose-100 hover:bg-rose-200"
              : ""
      }
    >
      <TableCell className="hidden md:table-cell">
        <Image
          src={campaign.room.imageUrl[0] ?? ""}
          alt="Image"
          className="size-20 rounded-lg"
        />
      </TableCell>
      <TableCell className="break-all">
        {campaign.name}
      </TableCell>
      <TableCell>
        <Badge
          className={
            campaign.status === "MATCHING"
              ? "border-red-400 bg-red-100 text-red-800 hover:border-red-600 hover:bg-red-600 hover:text-red-100"
              : campaign.status === "DRAFT"
                ? "border-yellow-300 bg-yellow-100 text-yellow-800 hover:border-yellow-800 hover:bg-yellow-800 hover:text-yellow-100"
                : campaign.status === "COMPLETED"
                  ? "border-green-300 bg-green-100 text-green-800"
                  : campaign.status === "BOOKED"
                    ? "border-blue-300 bg-blue-100 text-blue-800"
                    : campaign.status === "INTERNAL"
                      ? "border-gray-300 bg-white text-gray-500"
                      : "border-gray-300 bg-gray-100 text-gray-800 text-center"
          }
        >
          {capitalize(campaign.status.split("_").join(" ").toLowerCase())}
        </Badge>
      </TableCell>
      <TableCell className="hidden md:table-cell">
        {`${fromDate} - ${toDate}`}
      </TableCell>
      <TableCell className="hidden md:table-cell">
        {campaign.selectedDeal
          ? campaign.selectedDeal?.influencer.user.name
          : "No Influencer Selected"}
      </TableCell>
      <TableCell className="hidden text-right md:table-cell">
        {campaign.status === "DRAFT" && (
          <Button
            onClick={(e) => {
              e.preventDefault();
              executePublish({
                campaignId: campaign.id,
                status: "INTERNAL",
                hotelId: hotelId,
              });
            }}
            disabled={!canCreate}
            className="bg-[#EF7045] text-white"
          >
            {isPending ? "Publishing..." : "Publish campaign"}
          </Button>
        )}
      </TableCell>
      <TableCell className="hidden text-right md:table-cell">
        <div className="flex justify-end gap-2">
          {/* Edit Button - hidden for COMPLETED campaigns */}
          {campaign.status !== "COMPLETED" && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Button
                    asChild
                    disabled={!canCreate}
                    variant={"outline"}
                    className="rounded-full"
                  >
                    <Link
                      href={`/dashboard/hotel/${hotelId}/campaigns/${campaign.id}/edit`}
                    >
                      <Edit
                        size={20}
                        className={isLoading ? "animate-pulse" : ""}
                      />
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {isLoading
                    ? "Checking campaign status..."
                    : hasDeals
                      ? "Edit campaign with limited options (date ranges cannot be modified)"
                      : "Edit this campaign"}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          {/* Copy Button - Always available */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Button
                  asChild
                  disabled={!canCreate}
                  variant={"outline"}
                  className="rounded-full"
                >
                  <Link
                    href={`/dashboard/hotel/${hotelId}/campaigns/${campaign.id}/copy`}
                  >
                    <CopyIcon size={20} />
                  </Link>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Create a new campaign using this template. Most fields will be
                pre-filled.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </TableCell>
    </TableRow>
  );
}
