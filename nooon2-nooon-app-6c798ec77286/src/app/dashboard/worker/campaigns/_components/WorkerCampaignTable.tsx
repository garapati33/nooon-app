import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CampaignStatus } from "@prisma/client";
import { WorkerCampaignTableRow } from "./WorkerCampaignTableRow";
import { listCampaignsForWorkers } from "@/actions/campaign/workerCampaignActions";

type WorkerCampaignTableProps = {
  query: string;
  currentPage: number;
  status?: CampaignStatus;
};

export async function WorkerCampaignTable(props: WorkerCampaignTableProps) {
  const { status, query, currentPage } = props;

  const [campaigns, error] = await listCampaignsForWorkers({
    query,
    status,
    currentPage,
  });

  if (error || !campaigns) return null;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden md:table-cell">Image</TableHead>
          <TableHead>Hotel</TableHead>
          <TableHead>Campaign Name</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden md:table-cell">Date window</TableHead>
          <TableHead className="hidden md:table-cell">Influencer</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {campaigns.map((campaign) => {
          return (
            <WorkerCampaignTableRow key={campaign.id} campaign={campaign} />
          );
        })}
      </TableBody>
    </Table>
  );
}
