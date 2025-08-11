import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { HotelTableRow } from "./HotelTableRow";
import { ListOrganizationsWithHotelsType } from "@/actions/organizationActions";
import { Skeleton } from "@/components/ui/skeleton";

type HotelTableProps = {
  hotels: ListOrganizationsWithHotelsType[0]["hotels"];
};

export async function HotelTable(props: HotelTableProps) {
  const { hotels } = props;

  if (!hotels) return null;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden md:table-cell md:w-40">
            <span className="sr-only">Hotel Image</span>
          </TableHead>
          <TableHead>Name</TableHead>
          <TableHead className="hidden md:table-cell">Campaigns</TableHead>
          <TableHead className="hidden md:table-cell">Rooms</TableHead>
          <TableHead className="hidden md:table-cell">Members</TableHead>
          <TableHead className="text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {hotels.map((hotel) => {
          return <HotelTableRow key={hotel.id} hotel={hotel} />;
        })}
      </TableBody>
    </Table>
  );
}
