import { SearchInput } from "@/components/SearchInput";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AccessStatus } from "@/utils/db/db";
import Pagination from "@/components/Pagination";
import { StatusFilter } from "@/components/StatusFilter";
import { PageProps } from "@/lib/types/page-props";
import { countOrganizationsForWorkers } from "@/actions/workerActions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Suspense } from "react";
import { OrganizationTableForWorkers } from "./_components/WorkerOrganizationTable";

export default async function OrganizationsListPage({
  searchParams,
}: PageProps<[], { query?: string; page?: string; status?: AccessStatus }>) {
  const query = searchParams.query || "";
  const currentPage = Number(searchParams?.page) || 1;
  const status = searchParams.status;

  const [totalPages] = await countOrganizationsForWorkers({
    query,
    status,
  });

  return (
    <>
      <div className="flex gap-4">
        <SearchInput placeholder="Search Organization" />
        <StatusFilter options={Object(AccessStatus)} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>View All Organizations</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            All organizations created on the platform. Follow the statuses to
            see which ones need your attention.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense
            fallback={<TableLoading />}
            key={query + currentPage + status}
          >
            <OrganizationTableForWorkers
              query={query}
              status={status}
              currentPage={currentPage}
            />
          </Suspense>
        </CardContent>
        <CardFooter>
          <Pagination currentPage={currentPage} totalPages={totalPages || 1} />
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
          <TableHead className="hidden md:table-cell"></TableHead>
          <TableHead>Organization</TableHead>
          <TableHead className="hidden md:table-cell">Description</TableHead>
          <TableHead className="hidden md:table-cell"></TableHead>
          <TableHead className="hidden md:table-cell"></TableHead>
          <TableHead>Status</TableHead>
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
        <TableRow>
          <TableCell colSpan={6}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
