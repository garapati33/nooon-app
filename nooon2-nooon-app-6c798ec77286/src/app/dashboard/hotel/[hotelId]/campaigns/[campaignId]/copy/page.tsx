import {
  getCampaignEditById,
  getCurrentUsage,
  listHotelRoomsAndBenefits,
} from "@/actions/campaign/hotelCampaignActions";
import { getHotelById } from "@/actions/hotel/hotelActions";
import { CampaignForm } from "@/features/hotels/components/campaigns/CampaignForm/CampaignForm";
import { type PageProps } from "@/lib/types/page-props";
import { prisma } from "@/utils/db/db";
import { getUserSubscription } from "@/utils/stripe/subscription";
import { canCreateNewCampaign } from "@/utils/stripe/subscription-limits";
import { Hotel } from "@prisma/client";

export default async function CopyCampaignPage({
  params,
}: PageProps<["hotelId" | "campaignId"]>) {
  const [campaign, error] = await getCampaignEditById({
    hotelId: params.hotelId,
    campaignId: params.campaignId,
  });

  const currentSubscription = await getUserSubscription(params.hotelId);
  const [initialData, error2] = await listHotelRoomsAndBenefits({
    hotelId: params.hotelId,
  });

  const [usage] = await getCurrentUsage({ hotelId: params.hotelId });
  const [hotel] = await getHotelById({ hotelId: params.hotelId });
  const canCreate =
    hotel?.customPlan != null
      ? true
      : canCreateNewCampaign(
          currentSubscription,
          hotel as Hotel,
          usage?.campaignsThisMonth || 0,
        );

  if (!campaign || error || !initialData || error2) return null;

  return (
    <div className="min-h-screen bg-white">
      <CampaignForm
        campaign={campaign as any}
        hotelId={params.hotelId}
        rooms={initialData.rooms}
        benefits={initialData.benefits}
        canCreate={canCreate}
      />
    </div>
  );
}
