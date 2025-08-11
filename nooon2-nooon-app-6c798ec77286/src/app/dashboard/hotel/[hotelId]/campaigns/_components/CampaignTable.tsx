import {
  getCurrentUsage,
  listHotelCampaigns,
} from "@/actions/campaign/hotelCampaignActions";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CampaignStatus, Hotel } from "@prisma/client";
import { CampaignTableRow } from "./CampaignTableRow";
import { getUserSubscription } from "@/utils/stripe/subscription";
import { canCreateNewCampaign } from "@/utils/stripe/subscription-limits";
import { getHotelById } from "@/actions/hotel/hotelActions";
type CampaignTableProps = {
  hotelId: string;
  query: string;
  currentPage: number;
  status?: CampaignStatus;
  customPlan: boolean;
};

export async function CampaignTable(props: CampaignTableProps) {
  const { hotelId, status, query, currentPage, customPlan } = props;
  const [hotel, error] = await getHotelById({ hotelId });
  const [campaigns] = await listHotelCampaigns({
    hotelId: hotelId,
    query,
    status,
    currentPage,
  });
  const currentSubscription = await getUserSubscription(hotelId);
  if (error || !campaigns) return null;

  const [usage] = await getCurrentUsage({ hotelId });
  const canCreate =
    hotel?.customPlan != null
      ? true
      : canCreateNewCampaign(
          currentSubscription,
          { id: hotelId } as Hotel,
          usage?.campaignsThisMonth || 0,
        );

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden md:table-cell">Image</TableHead>
          <TableHead>Campaign Name</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden md:table-cell">Date window</TableHead>
          <TableHead className="hidden md:table-cell">Influencer</TableHead>
          <TableHead className="hidden md:table-cell">Publish</TableHead>
          <TableHead className="hidden text-right md:table-cell"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {campaigns.map((campaign) => {
          return (
            <CampaignTableRow
              key={campaign.id}
              campaign={campaign}
              hotelId={hotelId}
              canCreate={canCreate}
            />
          );
        })}
      </TableBody>
    </Table>
  );
}
