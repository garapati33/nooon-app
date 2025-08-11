import {
  checkCampaignHasDeals,
  getCampaignEditById,
  getCurrentUsage,
  listHotelRoomsAndBenefits,
} from "@/actions/campaign/hotelCampaignActions";
import { getHotelById } from "@/actions/hotel/hotelActions";
import { CampaignForm } from "@/features/hotels/components/campaigns/CampaignForm/CampaignForm";
import { type PageProps } from "@/lib/types/page-props";
import { getUserSubscription } from "@/utils/stripe/subscription";
import { canCreateNewCampaign } from "@/utils/stripe/subscription-limits";
import { Hotel } from "@prisma/client";

export default async function EditCampaignPage({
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

  // Check if campaign has any deals
  const [hasDeal] = await checkCampaignHasDeals({
    campaignId: params.campaignId,
    hotelId: params.hotelId,
  });

  if (!campaign || error || !initialData || error2) return null;

  return (
    <div className="min-h-screen bg-white">
      <CampaignForm
        campaign={campaign}
        hotelId={params.hotelId}
        rooms={initialData.rooms}
        benefits={initialData.benefits}
        canCreate={canCreate}
        hasDeal={hasDeal || false}
        hotelAccounts={hotel?.handles || ""}
        hotelHashtags={hotel?.hashtags || ""}
      />
    </div>
  );
}
