import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function HotelTableSkeleton() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden md:table-cell md:w-40"></TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Campaigns</TableHead>
          <TableHead className="hidden md:table-cell">Rooms</TableHead>
          <TableHead className="hidden md:table-cell">Members</TableHead>
          <TableHead className="hidden text-right md:table-cell"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell colSpan={6}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={6}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={6}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={6}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={6}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
