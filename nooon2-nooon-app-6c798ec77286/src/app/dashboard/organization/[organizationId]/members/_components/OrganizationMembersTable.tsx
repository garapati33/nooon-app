import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { OrganizationMembersTableRow } from "./OrganizationMembersTableRow";
import { listOrganizationMembers } from "../_actions/list-organization-members";

type OrganizationMembersTableProps = {
  organizationId: string;
  currentPage: number;
  query: string;
};

export async function OrganizationMembersTable(
  props: OrganizationMembersTableProps,
) {
  const { organizationId, currentPage, query } = props;

  const [data, error] = await listOrganizationMembers({
    organizationId,
    currentPage,
    query,
  });

  if (!data || error) return null;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Image</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Role</TableHead>
          <TableHead className="text-right">Delete</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.members.map((member) => (
          <OrganizationMembersTableRow
            member={member}
            key={member.userId}
            currentUserId={data.ctx.user.id}
            currentUserRole={data.ctx.role}
          />
        ))}
      </TableBody>
    </Table>
  );
}
