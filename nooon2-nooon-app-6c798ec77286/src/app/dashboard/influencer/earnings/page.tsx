import { getCurrentInfluencer } from "@/actions/influencerActions";
import { InfluencerEarningsTable } from "./_components/InfluencerEarningsTable";
import { notFound } from "next/navigation";

export default async function InfluencerEarningsPage() {
  const [influencer, error] = await getCurrentInfluencer();

  if (!influencer || error) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Content Earnings</h1>
        <p className="text-muted-foreground">
          Track your content sales and payout status
        </p>
      </div>

      <InfluencerEarningsTable influencerId={influencer.id} />
    </div>
  );
}
