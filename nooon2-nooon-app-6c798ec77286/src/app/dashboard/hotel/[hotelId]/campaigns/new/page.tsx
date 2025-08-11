import { getCurrentUsage } from "@/actions/campaign/hotelCampaignActions";
import { getHotelById } from "@/actions/hotel/hotelActions";
import { CampaignForm } from "@/features/hotels/components/campaigns/CampaignForm/CampaignForm";
import { type PageProps } from "@/lib/types/page-props";
import { Hotel, prisma } from "@/utils/db/db";
import { hotelProcedure } from "@/utils/procedures";
import { getUserSubscription } from "@/utils/stripe/subscription";
import { canCreateNewCampaign } from "@/utils/stripe/subscription-limits";

const listHotelRoomsAndBeneftis = hotelProcedure.handler(async ({ input }) => {
  return await prisma.hotel.findFirst({
    where: {
      id: input.hotelId,
    },
    select: {
      benefits: true,
      rooms: true,
    },
  });
});

export default async function NewCampaignPage({
  params,
}: PageProps<["hotelId"]>) {
  const [initialData, error] = await listHotelRoomsAndBeneftis({
    hotelId: params.hotelId,
  });
  const currentSubscription = await getUserSubscription(params.hotelId);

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

  if (!initialData || error) throw new Error("Something not ok happened");

  return (
    <div className="min-h-screen bg-white">
      <CampaignForm
        hotelId={params.hotelId}
        rooms={initialData.rooms}
        benefits={initialData.benefits}
        canCreate={canCreate}
        hotelAccounts={hotel?.handles || ""}
        hotelHashtags={hotel?.hashtags || ""}
      />
    </div>
  );
}
