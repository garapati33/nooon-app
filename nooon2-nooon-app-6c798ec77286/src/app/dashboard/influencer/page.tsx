import { getCurrentInfluencer } from "@/actions/influencerActions";
import { listAvailableCampaignsForInfluencer } from "@/actions/campaign/influencerCampaignActions";
import { SearchInput } from "@/components/SearchInput";
import { StatusFilter } from "@/components/StatusFilter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DealStatus } from "@prisma/client";
import { Hourglass, Info } from "lucide-react";
import { redirect } from "next/navigation";
import InfluencerCampaignList from "@/features/influencers/components/cards/InfluencerCampaignList";
import { InstagramConnectionAlert } from "@/components/InstagramConnectionAlert";
import { ContentEarningsBanner } from "@/components/influencer/ContentEarningsBanner";

export default async function InfluencersRootPage({
  searchParams,
}: {
  searchParams?: { query?: string; status?: DealStatus };
}) {
  const [influencer, error] = await getCurrentInfluencer();
  const query = searchParams?.query || "";
  const status = searchParams?.status;
  console.log("influencer", influencer);
  if (!influencer || error) return null;
  if (!influencer.instagram) redirect("/dashboard/influencer/edit");

  if (influencer.status === "PENDING") {
    return (
      <Card className="flex-1 text-center">
        <CardHeader className="flex flex-col items-center">
          <Hourglass size={40} className="mb-5 mt-5" />
          <CardTitle>Thank you for joining nooon!</CardTitle>
        </CardHeader>
        <CardContent>
          Your account is being verified. You can soon access the platform and
          book deals created for you.
        </CardContent>
      </Card>
    );
  }

  if (influencer.status === "REJECTED") {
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
            We weren&apos;t able to accept your profile this time. It may be due
            to:
          </p>
          <ul className="mb-4 list-inside list-disc">
            <li>Your follower count is under 10k</li>
            <li>We didn&apos;t find a perfect match with our audience</li>
            <li>Your engagement rate doesn&apos;t align with our guidelines</li>
          </ul>
          Feel free to update your profile and try again later!
        </CardContent>
      </Card>
    );
  }

  const [initialCampaigns] = await listAvailableCampaignsForInfluencer({
    query,
    status,
    currentPage: 1,
  });

  console.dir(initialCampaigns, { depth: null });

  return (
    <div className="space-y-4 sm:space-y-6">
      <InstagramConnectionAlert />

      {/* Unified Content Earnings Banner */}
      <ContentEarningsBanner
        influencerId={influencer.id}
        hasStripeAccount={!!influencer.stripeConnectAccountId}
        totalEarnings={0} // TODO: Calculate from purchases
        contentCount={0} // TODO: Calculate from content listings
        stripeConnectAccountId={influencer.stripeConnectAccountId}
        onboardingCompleted={influencer.stripeOnboardingCompleted}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        <div className="sm:col-span-1 lg:col-span-2">
          <SearchInput placeholder="Search Deals" />
        </div>
        <div className="sm:col-span-1">
          <StatusFilter options={Object(DealStatus)} />
        </div>
      </div>

      <InfluencerCampaignList
        initialCampaigns={initialCampaigns as any}
        query={query}
        status={status}
      />
    </div>
  );
}
