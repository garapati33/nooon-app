import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SelectDealListRow } from "./SelectDealListItem";
import { getCampaignDealsById } from "@/actions/campaign/hotelCampaignActions";

type DealListProps = {
  hotelId: string;
  campaignId: string;
  currentPage: number;
};

export async function DealListTable(props: DealListProps) {
  const { hotelId, campaignId, currentPage } = props;

  const [deals, error] = await getCampaignDealsById({
    campaignId,
    currentPage,
    hotelId,
  });

  if (!deals || error) throw new Error("Error");

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead></TableHead>
          <TableHead className="hidden md:table-cell"></TableHead>
          <TableHead>Name</TableHead>
          <TableHead className="hidden md:table-cell">Instagram</TableHead>

          <TableHead className="hidden md:table-cell">Date</TableHead>
          <TableHead className="hidden text-center md:table-cell">
            Reels
          </TableHead>
          <TableHead className="hidden text-center md:table-cell">
            Stories
          </TableHead>
          <TableHead className="hidden text-center md:table-cell">
            Posts
          </TableHead>
          <TableHead className="text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {deals.map((deal) => (
          <SelectDealListRow deal={deal} key={deal.id} hotelId={hotelId} />
        ))}
      </TableBody>
    </Table>
  );
}
