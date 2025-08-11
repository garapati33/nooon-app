"use client";

import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import Image from "@/components/image";
import { capitalize } from "@/lib/common/capitalize";
import { ListAvailableCampaignsForInfluencerType } from "@/actions/campaign/influencerCampaignActions";

type DealsTableRowProps = {
  campaigns: ListAvailableCampaignsForInfluencerType;
};

export default function DealsTableRow({ campaigns }: DealsTableRowProps) {
  const router = useRouter();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden md:table-cell">Image</TableHead>
          <TableHead>Campaign</TableHead>
          <TableHead>Hotel</TableHead>
          <TableHead className="hidden md:table-cell">Dates</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {campaigns.map((campaign) => {
          const fromDate = format(new Date(campaign.booking_window_from), "dd.MM.yyyy");
          const toDate = format(new Date(campaign.booking_window_to), "dd.MM.yyyy");

          const handleRowClick = () => {
            router.push(`/dashboard/influencer/deals/${campaign.id}`);
          };

          return (
            <TableRow
              key={campaign.id}
              onClick={handleRowClick}
              className={`cursor-pointer ${
                campaign.deals[0]?.status === "CREATED"
                  ? "bg-red-100 hover:bg-red-200"
                  : "hover:bg-gray-50"
              }`}
            >
              <TableCell className="hidden md:table-cell">
                <div className="relative h-20 w-32 rounded-lg bg-slate-100 overflow-hidden">
                  {campaign.room.imageUrl[0] && (
                    <Image
                      src={campaign.room.imageUrl[0]}
                      alt="Image"
                      fill
                      className="object-cover"
                    />
                  )}
                </div>
              </TableCell>
              <TableCell className="break-all">{campaign.name}</TableCell>
              <TableCell>{campaign.hotel.name}</TableCell>
              <TableCell className="hidden md:table-cell">{`${fromDate} - ${toDate}`}</TableCell>
              <TableCell>
                <Badge>
                  {campaign.deals.length > 1
                    ? "Available"
                    : capitalize(campaign.deals[0]?.status.toLowerCase() || "unknown")}
                </Badge>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
