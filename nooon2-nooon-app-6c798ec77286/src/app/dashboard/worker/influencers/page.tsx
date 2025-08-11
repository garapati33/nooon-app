import { SearchInput } from "@/components/SearchInput";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { WorkerInfluencerTable } from "@/app/dashboard/worker/influencers/_components/WorkerInfluencerTable";
import { cn } from "@/lib/common/utils";
import { AccessStatus } from "@/utils/db/db";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import Pagination from "@/components/Pagination";
import { StatusFilter } from "@/components/StatusFilter";
import { PageProps } from "@/lib/types/page-props";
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
import { countInfluencersForWorkers } from "@/actions/workerActions";

export default async function InfluencersListPage({
  searchParams,
}: PageProps<[], { query?: string; page?: string; status?: AccessStatus }>) {
  const query = searchParams.query || "";
  const currentPage = Number(searchParams?.page) || 1;
  const status = searchParams.status;

  const [totalPages] = await countInfluencersForWorkers({
    query,
    status,
  });

  return (
    <>
      <div className="flex gap-4">
        <SearchInput placeholder="Search Influencer" />
        <StatusFilter options={Object(AccessStatus)} />
        <Link
          href="/dashboard/worker/influencers/invite"
          className={cn(buttonVariants(), "gap-2 bg-primary")}
        >
          INVITE NEW INFLUENCER
          <PlusIcon size={20} color="white" />
        </Link>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>View All Influencers</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            All influencers who have signed up to nooon. Check the statuses to
            see which ones need your attention.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense
            fallback={<TableLoading />}
            key={query + status + currentPage}
          >
            <WorkerInfluencerTable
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
          <TableHead className="hidden md:table-cell">Image</TableHead>
          <TableHead>Influencer</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden md:table-cell">Followers</TableHead>
          <TableHead className="hidden md:table-cell">Location</TableHead>
          <TableHead className="hidden text-right md:table-cell">
            Actions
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
        <TableRow>
          <TableCell colSpan={6}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
