import { listOrganizations } from "@/actions/organizationActions";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { OrganizationTableRow } from "./OrganizationTableRow";
import { ErrorHandler } from "@/components/ErrorHandler";

type OrganizationTableProps = { query: string; currentPage: number };

export async function OrganizationsTable(props: OrganizationTableProps) {
  const [organizations, error] = await listOrganizations();

  if (error) return <ErrorHandler code={error.code} message={error.message} />;
  if (!organizations) return null;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead className="hidden md:table-cell">Created At</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {organizations.map((organization) => (
          <OrganizationTableRow
            organization={organization}
            key={organization.id}
          />
        ))}
      </TableBody>
    </Table>
  );
}
