import { ListOrganizationsType } from "@/actions/organizationActions";
import { TableCell, TableRow } from "@/components/ui/table";
import Link from "next/link";

type OrganizationTableRowProps = {
  organization: ListOrganizationsType[0];
};

export function OrganizationTableRow(props: OrganizationTableRowProps) {
  const { organization } = props;

  return (
    <Link href={`/dashboard/organization/${organization.id}`} legacyBehavior>
      <TableRow className="cursor-pointer" key={organization.id}>
        <TableCell className="font-medium">{organization.name}</TableCell>
        <TableCell className="hidden md:table-cell">
          {new Date(organization.createdAt).toDateString()}
        </TableCell>
        <TableCell>{organization.status}</TableCell>
      </TableRow>
    </Link>
  );
}
