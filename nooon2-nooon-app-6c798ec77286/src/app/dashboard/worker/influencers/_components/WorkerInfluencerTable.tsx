import { AccessStatus } from "@prisma/client";
import { listInfluencersForWorkers } from "@/actions/workerActions";
import { WorkerInfluencerTableRow } from "@/app/dashboard/worker/influencers/_components/WorkerInfluencerTableRow";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type InfluencerTableProps = {
  query: string;
  status?: AccessStatus;
  currentPage: number;
};

export async function WorkerInfluencerTable(props: InfluencerTableProps) {
  const { query, status, currentPage } = props;

  const [influencers, error] = await listInfluencersForWorkers({
    query,
    status,
    currentPage,
  });

  if (error || !influencers) return null;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden md:table-cell">Image</TableHead>
          <TableHead>Influencer</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden md:table-cell">Followers</TableHead>
          <TableHead className="hidden md:table-cell">Location</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {influencers.map((influencer) => {
          return (
            <WorkerInfluencerTableRow
              key={influencer.id}
              influencer={influencer}
              query={query}
              status={status}
              currentPage={currentPage}
            />
          );
        })}
      </TableBody>
    </Table>
  );
}
