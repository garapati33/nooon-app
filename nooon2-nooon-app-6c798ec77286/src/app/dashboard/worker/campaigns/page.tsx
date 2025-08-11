import { countCampaignsForWorkers } from "@/actions/campaign/workerCampaignActions";
import Pagination from "@/components/Pagination";
import { SearchInput } from "@/components/SearchInput";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusFilter } from "@/components/StatusFilter";
import { CampaignStatus } from "@/utils/db/db";
import { PageProps } from "@/lib/types/page-props";
import { WorkerCampaignTable } from "./_components/WorkerCampaignTable";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

// Exclude 'DRAFT' from campaign statuses since workers don't see campaigns that are drafts
const WorkersCampaignStatuses = [
  CampaignStatus.INTERNAL,
  CampaignStatus.MATCHING,
  CampaignStatus.AWAITING_BOOKING,
  CampaignStatus.BOOKED,
  CampaignStatus.COMPLETED,
  CampaignStatus.CANCELED,
];

// TODO JOA: Refactor this later
export default async function WorkerCampaigns({
  searchParams,
}: PageProps<[], { query?: string; page?: string; status?: CampaignStatus }>) {
  const query = searchParams.query || "";
  const currentPage = Number(searchParams?.page) || 1;
  const status = searchParams.status;

  const [totalPages] = await countCampaignsForWorkers({
    query,
    status,
  });

  return (
    <>
      <div className="flex gap-4">
        <SearchInput placeholder="Search Campaign" />
        <StatusFilter options={WorkersCampaignStatuses} />
      </div>
      <Card className="flex-1">
        <CardHeader>
          <CardTitle>View All Campaigns</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            All campaigns hotels have created. Follow the status changes to stay
            up-to-date on the progress of the campaigns.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense
            fallback={<TableLoading />}
            key={query + currentPage + status}
          >
            <WorkerCampaignTable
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
          <TableHead>Hotel</TableHead>
          <TableHead>Campaign Name</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden md:table-cell">Date window</TableHead>
          <TableHead className="hidden md:table-cell">Influencer</TableHead>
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
      </TableBody>
    </Table>
  );
}
