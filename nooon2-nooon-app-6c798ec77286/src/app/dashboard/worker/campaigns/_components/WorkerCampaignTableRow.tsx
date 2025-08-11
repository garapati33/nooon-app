import { ListCampaignsForWorkersType } from "@/actions/campaign/workerCampaignActions";
import Image from "@/components/image";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import { capitalize } from "@/lib/common/capitalize";
import { format } from "date-fns";
import Link from "next/link";

type WorkerCampaignTableRowProps = {
  campaign: ListCampaignsForWorkersType[0];
};

export async function WorkerCampaignTableRow(
  props: WorkerCampaignTableRowProps,
) {
  const { campaign } = props;

  return (
    <Link
      key={campaign.id}
      href={`/dashboard/worker/campaigns/${campaign.id}`}
      legacyBehavior
    >
      {/* <TableRow className="cursor-pointer"> */}
      <TableRow
        className={`cursor-pointer ${campaign.status === "INTERNAL" ? "bg-yellow-50 hover:bg-yellow-100" : campaign.status === "AWAITING_BOOKING" ? "bg-rose-100 hover:bg-rose-200" : null}`}
      >
        <TableCell className="hidden md:table-cell">
          <Image
            src={campaign.room.imageUrl[0] ?? ""}
            alt="Image"
            width={100}
            height={100}
            className="rounded-lg"
          />
        </TableCell>
        <TableCell>{campaign.hotel.name}</TableCell>
        <TableCell>{campaign.name}</TableCell>
        <TableCell>
          <Badge
            className={
              campaign.status === "AWAITING_BOOKING"
                ? "border-red-300 bg-red-100 text-red-800 hover:border-red-800 hover:bg-red-800 hover:text-red-100 text-center"
                : campaign.status === "INTERNAL"
                  ? "border-yellow-300 bg-yellow-100 text-yellow-800 hover:border-yellow-800 hover:bg-yellow-800 hover:text-yellow-100"
                  : "border-gray-300 bg-gray-100 text-gray-800 hover:text-gray-100 text-center"
            }
            variant="secondary"
          >
            {capitalize(campaign.status.split("_").join(" ").toLowerCase())}
          </Badge>
        </TableCell>
        <TableCell className="hidden md:table-cell">
          {format(new Date(campaign.booking_window_from), "dd.MM.yyyy")}
          {" - "}
          {format(new Date(campaign.booking_window_to), "dd.MM.yyyy")}
        </TableCell>
        <TableCell className="hidden md:table-cell">
          {campaign.selectedDeal
            ? campaign.selectedDeal?.influencer.user.name
            : "No Influencer Selected"}
        </TableCell>
      </TableRow>
    </Link>
  );
}
