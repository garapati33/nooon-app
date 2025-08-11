import {
  getHotelCampaignById,
  getOrCreateChat,
} from "@/actions/campaign/hotelCampaignActions";
import { ChatPopup } from "@/features/chat/components";
import { Stepper } from "@/components/stepper";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { CampaignSelectedInfluecer } from "@/features/hotels/components/campaigns/ViewCampaign/CampaignSelectedInfluencer";
import { Dates } from "@/features/hotels/components/campaigns/ViewCampaign/Dates";
import { PersonalizedContentDeal } from "@/features/hotels/components/campaigns/ViewCampaign/PersonalizedContentDeal";
import { SelectDealList } from "@/features/hotels/components/campaigns/ViewCampaign/SelectDealList";
import { ViewCampaignAudience } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignAudience";
import { ViewCampaignBasicInfo } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignBasicInfo";
import { ViewCampaignBenefits } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignBenefits";
import { ViewCampaignInstructions } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignInstructions";
import { ViewCampaignRoomImages } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignRoomImages";
import { campaignStatusStepsWithLabels } from "@/lib/common/stepperSteps";
import { type PageProps } from "@/lib/types/page-props";
import { ViewCampaignAnalytics } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignAnalytics";
import { Button } from "@/components/ui/button";
import { Edit, CopyIcon } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/utils/db/db";
import { StoryTakeoverInfoBadge } from "@/features/hotels/components/campaigns/CampaignForm/StoryTakeoverInfo";

/**
 * Campaign View For Hotels
 */
export default async function CampaignIdPage({
  params,
  searchParams,
}: PageProps<["campaignId" | "hotelId"], { page?: string }>) {
  const currentPage = Number(searchParams?.page) || 1;

  const [data, error] = await getHotelCampaignById({
    campaignId: params.campaignId,
    hotelId: params.hotelId,
  });
  if (!data) throw new Error("Campaign data not found");
  const [chatData, chatError] = await getOrCreateChat({
    targetUserId: data?.selectedDeal?.influencer.userId as string,
    hotelId: params.hotelId,
  });
  if (!data || error) throw new Error("Error");
  const { benefits, hotel, room, selectedDeal, ...campaign } = data;

  // Check if campaign has any deals
  const hasDeals =
    (await prisma.deal.count({
      where: { campaignId: params.campaignId },
    })) > 0;

  return (
    <>
      {/* Show Story Takeover badge if this is a Story Takeover campaign */}
      {campaign.contentType === "STORY" && (
        <div className="mb-4">
          <StoryTakeoverInfoBadge />
        </div>
      )}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Campaign Name: {campaign.name}</CardTitle>
          {campaign.status !== "COMPLETED" && (
            <Link
              href={`/dashboard/hotel/${params.hotelId}/campaigns/${params.campaignId}/edit`}
            >
              <Button variant="outline" className="gap-2">
                <Edit className="h-4 w-4" />
                Edit Campaign
              </Button>
            </Link>
          )}
        </CardHeader>
      </Card>
      <Stepper
        currentStep={campaign.status}
        steps={campaignStatusStepsWithLabels}
      />
      {selectedDeal && (
        <Dates
          from={selectedDeal?.selected_booking_window_from!}
          to={selectedDeal?.selected_booking_window_to!}
        />
      )}
      {selectedDeal && <PersonalizedContentDeal selectedDeal={selectedDeal} />}
      <CampaignSelectedInfluecer
        influencer={selectedDeal?.influencer}
        hotelId={hotel.id}
      />
      {campaign.status === "MATCHING" && (
        <SelectDealList
          hotelId={hotel.id}
          campaignId={params.campaignId}
          currentPage={currentPage}
        />
      )}
      <div className="flex flex-col gap-4 md:flex-row">
        <ViewCampaignRoomImages hotelRoomImages={room.imageUrl ?? []} />
        <ViewCampaignBasicInfo
          campaign={campaign}
          hotel={hotel}
          hotelRoom={room}
        />
      </div>
      {selectedDeal && (
        <ViewCampaignAnalytics
          dealId={selectedDeal.id}
          hotelId={params.hotelId}
        />
      )}
      <ViewCampaignInstructions campaign={campaign} />
      <ViewCampaignBenefits benefits={benefits} />
      <ViewCampaignAudience campaign={campaign} />
      <ChatPopup
        campaign={campaign}
        hotel={hotel}
        chatId={chatData?.id as string}
        influencerId={selectedDeal?.influencer.userId as string}
        influencerEmail={selectedDeal?.influencer.user.email as string}
      />
    </>
  );
}
