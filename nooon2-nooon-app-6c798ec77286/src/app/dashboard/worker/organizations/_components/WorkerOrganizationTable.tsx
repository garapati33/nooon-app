import { listOrganizationsForWorkers } from "@/actions/workerActions";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AccessStatus } from "@prisma/client";
import { WorkerOrganizationTableRow } from "./WorkerOrganizationTableRow";

type OrganizationTableProps = {
  query: string;
  status?: AccessStatus;
  currentPage: number;
};

export async function OrganizationTableForWorkers(
  props: OrganizationTableProps,
) {
  const { query, status, currentPage } = props;

  const [organizations, error] = await listOrganizationsForWorkers({
    query,
    status,
    currentPage,
  });

  if (error || !organizations) return null;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden md:table-cell"></TableHead>
          <TableHead>Organization</TableHead>
          <TableHead className="hidden md:table-cell">Description</TableHead>
          <TableHead className="hidden md:table-cell"></TableHead>
          <TableHead className="hidden md:table-cell"></TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {organizations?.map((organization) => {
          return (
            <WorkerOrganizationTableRow
              key={organization.id}
              organization={organization}
            />
          );
        })}
      </TableBody>
    </Table>
  );
}
