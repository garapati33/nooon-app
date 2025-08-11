import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function OrganizationTableSkeleton() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead className="hidden md:table-cell">Created At</TableHead>
          <TableHead className="hidden md:table-cell">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell colSpan={3}>
            <Skeleton className="h-6 w-full md:h-[52px]" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={3}>
            <Skeleton className="h-6 w-full md:h-[52px]" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={3}>
            <Skeleton className="h-6 w-full md:h-[52px]" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={3}>
            <Skeleton className="h-6 w-full md:h-[52px]" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={3}>
            <Skeleton className="h-6 w-full md:h-[52px]" />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
