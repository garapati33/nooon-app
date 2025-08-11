import { getCurrentInfluencer } from "@/actions/influencerActions";
import { SearchInput } from "@/components/SearchInput";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Hourglass, Info } from "lucide-react";
import { Suspense } from "react";
import DealsTable from "./_components/DealsTable";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import Pagination from "@/components/Pagination";
import { DealStatus } from "@prisma/client";
import { countAvailableCampaignsForInfluencer } from "@/actions/campaign/influencerCampaignActions";
import { StatusFilter } from "@/components/StatusFilter";
import { type PageProps } from "@/lib/types/page-props";
import { redirect } from "next/navigation";

export default async function InfluencerDeals({
  searchParams,
}: PageProps<[], { query?: string; page?: string; status?: DealStatus }>) {
  const [influencer] = await getCurrentInfluencer();

  if (!influencer) return null;

  if (!influencer.instagram) {
    redirect("/dashboard/influencer/edit");
  }

  // Check for influencer status
  if (influencer && influencer.status === "PENDING") {
    return (
      <Card className="flex-1 text-center">
        <CardHeader className="flex flex-col items-center">
          <Hourglass size={40} className="mb-5 mt-5" />
          <CardTitle>Thank you for joining nooon!</CardTitle>
        </CardHeader>
        <CardContent>
          Just a moment! Your account is being verified by nooon. You can soon
          access the platform and book deals created for you.
        </CardContent>
      </Card>
    );
  }

  // Influencer rejected
  if (influencer && influencer.status === "REJECTED") {
    return (
      <Card className="flex-1 text-center">
        <CardHeader className="flex flex-col items-center">
          <Info size={40} className="mb-5 mt-5" />
          <CardTitle>
            Oops! Looks like it&apos;s not your time just yet.
          </CardTitle>
        </CardHeader>
        <CardContent className="md:ml-80 md:mr-80">
          <p className="mb-4">
            Thank you so much for your interest in joining nooon! After
            reviewing your profile, we weren&apos;t able to accept it this time
            around. This could be due to one of the following:
          </p>
          <ul className="mb-4 list-inside list-disc">
            <li>Your follower count is currently under 10k</li>
            <li>
              We didn&apos;t find a perfect match with our target audience
            </li>
            <li>
              Your content style or engagement rate doesn&apos;t align with our
              current guidelines
            </li>
          </ul>
          But don&apos;t worry, this isn&apos;t a &apos;no&apos; forever! Feel
          free to update your profile and give it another go. We&apos;re excited
          to see how you grow and hope to welcome you to the nooon community
          soon!
        </CardContent>
      </Card>
    );
  }

  // Influencer accepted, allow data fetching
  const query = searchParams?.query || "";
  const currentPage = Number(searchParams?.page) || 1;
  const status = searchParams.status;

  const [totalPages] = await countAvailableCampaignsForInfluencer({
    status,
    query,
  });

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <SearchInput placeholder="Search Deals" />
        <StatusFilter options={Object(DealStatus)} />
      </div>
      {/* Deals / Campaigns */}
      <Card className="flex-1">
        <CardHeader>
          <CardTitle>View All Deals</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            View all deals created for you. Apply for new deals and see the
            progress of your accepted and ongoing collaborations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense
            fallback={<TableLoading />}
            key={query + currentPage + status}
          >
            <DealsTable
              query={query}
              currentPage={currentPage}
              status={status}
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
          <TableHead>Campaign</TableHead>
          <TableHead>Hotel</TableHead>
          <TableHead className="hidden md:table-cell">Dates</TableHead>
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
      </TableBody>
    </Table>
  );
}
