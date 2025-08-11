import {
  countCampaigns,
  getCurrentUsage,
} from "@/actions/campaign/hotelCampaignActions";
import Pagination from "@/components/Pagination";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusFilter } from "@/components/StatusFilter";
import { cn } from "@/lib/common/utils";
import { CampaignStatus, Hotel } from "@prisma/client";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { type PageProps } from "@/lib/types/page-props";
import { CampaignTable } from "./_components/CampaignTable";
import { getUserSubscription } from "@/utils/stripe/subscription";
import { getSubscriptionLimits } from "@/utils/stripe/subscription-limits";
import { SubscriptionAlert } from "@/components/SubscriptionAlert";
import { Loader2 } from "lucide-react";
import { SubscriptionUsageBar } from "@/components/SubscriptionUsageBar";
import { notFound } from "next/navigation";
import { prisma } from "@/utils/db/db";

export default async function HotelCampaignsPage({
  params,
  searchParams,
}: PageProps<
  ["hotelId"],
  { query?: string; status?: CampaignStatus; page?: string }
>) {
  const query = searchParams?.query || "";
  const currentPage = Number(searchParams?.page) || 1;
  const status = searchParams.status;

  const hotel = await prisma.hotel.findUnique({
    where: { id: params.hotelId },
    select: {
      id: true,
      name: true,
      customPlan: true,
      customCampaignLimit: true,
      customRoomLimit: true,
      customBenefitLimit: true,
    },
  });

  if (!hotel) return notFound();

  const [totalPagesResult, subscription, [usage]] = await Promise.all([
    countCampaigns({
      hotelId: params.hotelId,
      query,
      status,
    }),
    getUserSubscription(params.hotelId),
    getCurrentUsage({ hotelId: params.hotelId }),
  ]);

  const limits = getSubscriptionLimits(subscription, hotel as Hotel);
  const canAddCampaign = hotel.customPlan
    ? (usage?.campaignsThisMonth || 0) < (hotel.customCampaignLimit || 1)
    : limits.hasAccess &&
      (usage?.campaignsThisMonth || 0) < limits.campaignsPerMonth;

  const totalPages = totalPagesResult[0] || 1;
  const requiredAlert =
    !hotel.customPlan && (!subscription || subscription.status !== "active");
  const limitAlert =
    limits.hasAccess &&
    (usage?.campaignsThisMonth || 0) >= limits.campaignsPerMonth;

  return (
    <>
      {!hotel?.customPlan && (
        <SubscriptionAlert
          hotelId={params.hotelId}
          title="Limited Access"
          description="You're on the free plan and can create one campaign at no cost. Upgrade your subscription to unlock more campaigns."
          show={requiredAlert}
        />
      )}

      <SubscriptionAlert
        hotelId={params.hotelId}
        title="Campaign Limit Reached"
        description={
          hotel.customPlan
            ? "Contact support to increase your custom plan limits"
            : "Upgrade your subscription to create more campaigns"
        }
        show={limitAlert && !requiredAlert}
        currentUsage={{
          used: usage?.campaignsThisMonth || 0,
          limit: limits.campaignsPerMonth,
          unit: "campaigns this month",
        }}
        customPlan={hotel.customPlan}
      />

      {/* Filters, Query Params */}
      <div className="flex flex-col gap-2 md:flex-row md:gap-4">
        <SearchInput placeholder="Search Campaign" />
        <StatusFilter options={Object(CampaignStatus)} />

        <div className="flex items-center gap-4 md:ml-auto">
          {(subscription?.status === "active" || hotel.customPlan) && (
            <SubscriptionUsageBar
              usage={usage?.campaignsThisMonth || 0}
              limit={limits.campaignsPerMonth}
              canAdd={canAddCampaign || false}
              unit="campaigns"
            />
          )}

          <Link
            href={`/dashboard/hotel/${params.hotelId}/campaigns/new`}
            className={cn(
              buttonVariants(),
              "gap-2",
              canAddCampaign
                ? "bg-primary hover:bg-primary/90"
                : "pointer-events-none bg-gray-400 opacity-50",
            )}
            title={
              !canAddCampaign
                ? "Subscribe to create campaigns"
                : "Add new campaign"
            }
          >
            CREATE NEW CAMPAIGN
            <PlusIcon size={20} color="white" />
          </Link>
        </div>
      </div>

      <Card className="flex-1">
        <CardHeader>
          <CardTitle>View All Campaigns</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            Manage all of the hotel&apos;s campaigns. Follow the status changes
            to stay up-to-date on the progress of the campaigns.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense
            fallback={<TableLoading />}
            key={query + currentPage + status}
          >
            <CampaignTable
              query={query}
              status={status}
              hotelId={params.hotelId}
              currentPage={currentPage}
              customPlan={hotel.customPlan}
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
          <TableHead>Campaign Name</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden md:table-cell">Date window</TableHead>
          <TableHead className="hidden md:table-cell">Influencer</TableHead>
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
      </TableBody>
    </Table>
  );
}
