import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { cn } from "@/lib/common/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SearchInput } from "@/components/SearchInput";
import { Suspense } from "react";
import Pagination from "@/components/Pagination";
import { countBenefits } from "@/actions/hotel/hotelBenefitActions";
import { BenefitList } from "./_components/BenefitList";
import { BenefitListLoading } from "./_components/BenefitListLoading";
import { type PageProps } from "@/lib/types/page-props";
import { getUserSubscription } from "@/utils/stripe/subscription";
import { getCurrentUsage } from "@/actions/campaign/hotelCampaignActions";
import { getSubscriptionLimits } from "@/utils/stripe/subscription-limits";
import { SubscriptionAlert } from "@/components/SubscriptionAlert";
import { SubscriptionUsageBar } from "@/components/SubscriptionUsageBar";
import { Hotel, prisma } from "@/utils/db/db";
import { getHotelById } from "@/actions/hotel/hotelActions";

export default async function HotelBenefitsPage({
  params,
  searchParams,
}: PageProps<["hotelId"], { query?: string; page?: string }>) {
  const query = searchParams?.query || "";
  const currentPage = Number(searchParams?.page) || 1;

  // Fetch subscription and usage data
  const [totalPagesResult, subscription, [usage]] = await Promise.all([
    countBenefits({
      query,
      hotelId: params.hotelId,
    }),
    getUserSubscription(params.hotelId),
    getCurrentUsage({ hotelId: params.hotelId }),
  ]);

  const [hotel] = await getHotelById({ hotelId: params.hotelId });

  const limits = getSubscriptionLimits(subscription, hotel as Hotel);
  const canAddBenefit =
    (usage?.benefitsThisMonth ?? 0) < limits.benefitsPerMonth;
  const totalPages = totalPagesResult[0] || 1;

  return (
    <>
      {!hotel?.customPlan && (
        <SubscriptionAlert
          hotelId={params.hotelId}
          title="Subscription Required"
          description="Subscribe to a plan to start adding benefits."
          show={!subscription || subscription.status !== "active"}
        />
      )}

      <SubscriptionAlert
        hotelId={params.hotelId}
        title="Benefit Limit Reached"
        description={
          hotel?.customPlan
            ? "Contact support to increase your custom plan limits"
            : "Upgrade your subscription to add more benefits"
        }
        show={
          limits.hasAccess &&
          (usage?.benefitsThisMonth || 0) >= limits.benefitsPerMonth
        }
        currentUsage={{
          used: usage?.benefitsThisMonth || 0,
          limit: limits.benefitsPerMonth,
          unit: "benefits",
        }}
        customPlan={hotel?.customPlan}
      />

      {/* Filters, Query Params */}
      <div className="flex flex-col gap-2 md:flex-row md:gap-4">
        <SearchInput placeholder="Search Benefit" />

        <div className="flex items-center gap-4 md:ml-auto">
          {(subscription?.status === "active" &&
            !subscription.price.product.name.includes("Superior")) ||
            (hotel?.customPlan && (
              <SubscriptionUsageBar
                usage={usage?.benefitsThisMonth || 0}
                limit={limits.benefitsPerMonth}
                canAdd={canAddBenefit || false}
                unit="benefits"
              />
            ))}
        </div>

        <Link
          href={
            canAddBenefit
              ? `/dashboard/hotel/${params.hotelId}/benefits/new`
              : "#"
          }
          className={cn(
            buttonVariants(),
            "gap-2",
            canAddBenefit
              ? "bg-primary hover:bg-primary/90"
              : "pointer-events-none bg-gray-400 opacity-50",
          )}
          title={!canAddBenefit ? "Benefit limit reached" : "Add new benefit"}
        >
          ADD NEW BENEFIT
          <PlusIcon size={20} color="white" />
        </Link>
      </div>

      {/* Benefits */}
      <Card className="flex-1">
        <CardHeader>
          <CardTitle>View All Benefits</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            Benefits your hotel offers. When creating a campaign, you can add
            benefits listed here for influencer to showcase and enjoy.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <Suspense fallback={<BenefitListLoading />} key={query + currentPage}>
            <BenefitList
              currentPage={currentPage}
              query={query}
              hotelId={params.hotelId}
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
