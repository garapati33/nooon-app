import { User } from "@prisma/client";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UsersTableRow } from "./UserTableRow";

type UsersTableProps = {
  users?: User[];
};

export async function UserTable(props: UsersTableProps) {
  const { users } = props;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Email</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Created Date</TableHead>
          <TableHead>User Type</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users?.map((user) => {
          return <UsersTableRow key={user.id} user={user} />;
        })}
      </TableBody>
    </Table>
  );
}
