import { getHotelById } from "@/actions/hotel/hotelActions";
import { listBenefits } from "@/actions/hotel/hotelBenefitActions";
import { listHotelRooms } from "@/actions/hotel/hotelRoomActions";
import Image from "@/components/image";
import { CampaignForm } from "@/features/hotels/components/campaigns/CampaignForm/CampaignForm";
import { Benefit, HotelRoom } from "@prisma/client";
export default async function BenefitsOnboardingPage({
  params,
}: {
  params: { hotelId: string };
}) {
  const [benefits] = await listBenefits({
    hotelId: params.hotelId,
    query: "",
    currentPage: 1,
  });
  const [rooms] = await listHotelRooms({
    hotelId: params.hotelId,
    query: "",
    currentPage: 1,
  });
  const [hotel] = await getHotelById({ hotelId: params.hotelId });

  return (
    <div className="h-full w-full bg-card p-12">
      <Image
        src="/1nooon-logo-white.png"
        fromPublicFolder
        className="mx-auto"
        width={140}
        height={25}
        alt="Nooon Life Logo"
      />
      <div className="mx-auto mt-9 max-w-[1320px] space-y-4 rounded-2xl bg-white px-4 py-16 md:px-24">
        <CampaignForm
          hotelId={params.hotelId}
          benefits={benefits as Benefit[]}
          rooms={rooms as HotelRoom[]}
          hotelAccounts={hotel?.handles || ""}
          hotelHashtags={hotel?.hashtags || ""}
        />
      </div>
    </div>
  );
}
