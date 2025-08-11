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
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Deal, Influencer, User } from "@prisma/client";
import Pagination from "@/components/Pagination";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { prisma } from "@/utils/db/db";
import { DealListTable } from "./DealListTable";

type SelectDealListProps = {
  hotelId: string;
  campaignId: string;
  currentPage: number;
};

export async function SelectDealList(props: SelectDealListProps) {
  const { hotelId, campaignId, currentPage } = props;

  const totalPages = await countProposedDealsByCampaign(campaignId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Applicants</CardTitle>
        <CardDescription>
          These influencers have applied for this campaign. Select your
          preferred influencer from the list, but please note only one (1)
          choice is allowed.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<TableLoading />} key={currentPage}>
          <DealListTable
            hotelId={hotelId}
            campaignId={campaignId}
            currentPage={currentPage}
          />
        </Suspense>
      </CardContent>
      <CardFooter>
        <Pagination currentPage={currentPage} totalPages={totalPages} />
      </CardFooter>
    </Card>
  );
}

const countProposedDealsByCampaign = async (campaignId: string) => {
  let totalPages = 1;

  const count = await prisma.deal.count({
    where: {
      campaignId: campaignId,
      status: "PROPOSED",
    },
  });

  if (count && count > 10) {
    totalPages = Math.ceil(count / 10);
  }

  return totalPages;
};

function TableLoading() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden md:table-cell"></TableHead>
          <TableHead>Name</TableHead>
          <TableHead className="hidden md:table-cell">Instagram</TableHead>
          <TableHead>Followers</TableHead>
          <TableHead>Engagement rate</TableHead>
          <TableHead className="hidden md:table-cell">Date</TableHead>
          <TableHead className="hidden text-center md:table-cell">
            Reels
          </TableHead>
          <TableHead className="hidden text-center md:table-cell">
            Stories
          </TableHead>
          <TableHead className="hidden text-center md:table-cell">
            Posts
          </TableHead>
          <TableHead className="text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell colSpan={10}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={10}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={10}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={10}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={10}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
