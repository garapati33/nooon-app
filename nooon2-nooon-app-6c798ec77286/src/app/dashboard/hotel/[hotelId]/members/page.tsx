import { countHotelMembers } from "@/actions/hotel/hotelMembershipActions";
import { SearchInput } from "@/components/SearchInput";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Pagination from "@/components/Pagination";
import { Suspense } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { HotelMemberTable } from "./_components/HotelMemberTable";
import { NewMemberDialog } from "./_components/NewMemberDialog";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { type PageProps } from "@/lib/types/page-props";

export default async function HotelMembersPage({
  params,
  searchParams,
}: PageProps<["hotelId"], { query?: string; page?: string }>) {
  const query = searchParams.query || "";
  const currentPage = Number(searchParams?.page) || 1;

  const [totalPages] = await countHotelMembers({
    hotelId: params.hotelId,
    query,
  });

  return (
    <>
      {/* Filters, Query Params */}
      <div className="flex flex-col gap-2 md:flex-row md:gap-4">
        <SearchInput placeholder="Search Member" />
        <Suspense
          key={params.hotelId}
          fallback={
            <Button variant="default" className="gap-2 bg-primary md:ml-auto">
              ADD NEW HOTEL MEMBER
              <PlusIcon size={20} color="white" />
            </Button>
          }
        >
          <NewMemberDialog hotelId={params.hotelId} />
        </Suspense>
      </div>

      {/* Members */}
      <Card className="flex-1">
        <CardHeader>
          <CardTitle>View All Hotel Members</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            If you&apos;re an admin you can add, delete and change membership
            levels of all members of the hotel. Members can only view the member
            list.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<TableLoading />} key={query + currentPage}>
            <HotelMemberTable
              hotelId={params.hotelId}
              currentPage={currentPage}
              query={query}
            />
          </Suspense>
        </CardContent>
        <CardFooter>
          <Pagination currentPage={currentPage} totalPages={totalPages!} />
        </CardFooter>
      </Card>
    </>
  );
}

function TableLoading() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden md:table-cell">Image</TableHead>
          <TableHead>Member</TableHead>
          <TableHead>Email</TableHead>
          <TableHead className="hidden md:table-cell">Role</TableHead>
          <TableHead className="hidden text-right md:table-cell">
            Delete
          </TableHead>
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
