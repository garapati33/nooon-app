import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listHotelMembers } from "@/actions/hotel/hotelMembershipActions";
import { HotelMemberTableRow } from "./HotelMemberTableRow";

type HotelMemberTableProps = {
  hotelId: string;
  currentPage: number;
  query: string;
};

export async function HotelMemberTable(props: HotelMemberTableProps) {
  const { hotelId, currentPage, query } = props;

  const [data, error] = await listHotelMembers({
    hotelId,
    currentPage,
    query,
  });

  if (!data || error) return null;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden md:table-cell">Image</TableHead>
          <TableHead>Member</TableHead>
          <TableHead className="hidden md:table-cell">Email</TableHead>
          <TableHead>Role</TableHead>
          <TableHead className="text-right">Delete</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.members.map((member) => (
          <HotelMemberTableRow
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
