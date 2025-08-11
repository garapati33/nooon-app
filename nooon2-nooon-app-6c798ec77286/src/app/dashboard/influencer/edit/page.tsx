import { getCurrentInfluencer } from "@/actions/influencerActions";
import { InfluencerForm } from "@/features/influencers/InfluencerForm";
import { notFound } from "next/navigation";

export default async function EditInfluencer() {
  const [influencer] = await getCurrentInfluencer();

  if (!influencer) notFound();

  return (
    <div className="space-y-6">
      <InfluencerForm userRole="INFLUENCER" influencer={influencer} />
    </div>
  );
}
