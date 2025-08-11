import { getInfluencerCampaignById } from "@/actions/campaign/influencerCampaignActions";
import { Stepper } from "@/components/stepper";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dates } from "@/features/hotels/components/campaigns/ViewCampaign/Dates";
import { InfluencerDealSelection } from "@/features/hotels/components/campaigns/ViewCampaign/InfluencerDealSelection";
import { PersonalizedContentDeal } from "@/features/hotels/components/campaigns/ViewCampaign/PersonalizedContentDeal";
import { ViewCampaignBasicInfo } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignBasicInfo";
import { ViewCampaignBenefits } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignBenefits";
import { ViewCampaignRoomImages } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignRoomImages";
import { dealStatusStepsWithLabels } from "@/lib/common/stepperSteps";
import Link from "next/link";
import { cn } from "@/lib/common/utils";
import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { type PageProps } from "@/lib/types/page-props";
import { ViewCampaignInstructions } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignInstructions";
import { InfluencerUploadedContent } from "@/features/hotels/components/campaigns/ViewCampaign/InfluencerUploadedContent";
import { ChatWithHotelButton } from "@/features/chat/components/ChatWithHotelButton";
import { ChatPopup } from "@/features/chat/components";
import { getOrCreateChat } from "@/actions/campaign/hotelCampaignActions";
import { getOrganizationUserId } from "@/actions/organizationActions";
import { InfluencerContentForm } from "@/features/influencers/components/InfluencerContentForm";
import { StoryTakeoverInfoCard } from "@/features/hotels/components/campaigns/CampaignForm/StoryTakeoverInfoCard";
import { InfluencerContentAssets } from "@/features/influencers/components/InfluencerContentAssets";

export default async function CampaignDealIdPage({
  params,
}: PageProps<["campaignId"]>) {
  const [data, error] = await getInfluencerCampaignById({
    campaignId: params.campaignId,
  });

  // TEMPORARY: TODO: Make this better :)
  if (error?.message === "REJECTED")
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            Unfortunately, you were not selected for this campaign.
          </CardTitle>
          <CardDescription>Please, apply for other campaigns.</CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/dashboard/influencer/deals"
            className={cn(buttonVariants(), "gap-2 bg-primary")}
          >
            <ArrowLeft />
            Back to deals
          </Link>
        </CardContent>
      </Card>
    );

  if (!data || error) return null;

  const { benefits, deals, hotel, room, influencer } = data;
  const { influencer: _, ...campaign } = data;
  // Add null checks
  if (!hotel || !room || !deals || !campaign) return null;

  const organizationUserId = await getOrganizationUserId(hotel.organizationId);
  const [chatData, chatError] = await getOrCreateChat({
    targetUserId: organizationUserId as string,
    hotelId: hotel.id,
  });

  const isAlreadyAppliedDeal = deals.find((deal) => deal.status !== "CREATED");
  return (
    <>
      {/* Show Story Takeover info card if this is a Story Takeover campaign */}
      {campaign.contentType === "STORY" && <StoryTakeoverInfoCard />}
      <Card>
        <CardHeader>
          <CardTitle>Campaign Name: {campaign.name}</CardTitle>
        </CardHeader>
        <CardContent>
          {isAlreadyAppliedDeal?.status !== "PROPOSED" && (
            <ChatWithHotelButton
              userId={campaign.selectedDeal?.influencerId as string}
              hotelId={hotel.id}
              targetUserId={organizationUserId as string}
              campaignId={campaign.id as string}
            />
          )}
        </CardContent>
      </Card>
      {isAlreadyAppliedDeal && (
        <>
          <Stepper
            currentStep={isAlreadyAppliedDeal.status}
            steps={dealStatusStepsWithLabels}
          />
          <Dates
            from={isAlreadyAppliedDeal.selected_booking_window_from!}
            to={isAlreadyAppliedDeal.selected_booking_window_to!}
          />
          <PersonalizedContentDeal selectedDeal={isAlreadyAppliedDeal} />
          {campaign.status === "BOOKED" && (
            <>
              <InfluencerContentForm
                dealId={isAlreadyAppliedDeal.id}
                initialData={{
                  contents: isAlreadyAppliedDeal.instaContents as any,
                }}
              />
            </>
          )}
          {/* Show content assets section when deal is ACCEPTED, BOOKED, or COMPLETED */}
          {(campaign.status === "AWAITING_BOOKING" ||
            campaign.status === "BOOKED" ||
            campaign.status === "COMPLETED") && (
            <InfluencerContentAssets
              dealId={isAlreadyAppliedDeal.id}
              followerCount={influencer?.follower_count!}
            />
          )}

          {campaign.status === "COMPLETED" && (
            <InfluencerUploadedContent
              images={campaign.selectedDeal?.imageUrls || []}
              userType="INFLUENCER"
            />
          )}
        </>
      )}
      <div className="flex flex-col gap-4 md:flex-row">
        <ViewCampaignRoomImages hotelRoomImages={room.imageUrl ?? []} />
        <ViewCampaignBasicInfo
          campaign={campaign as any}
          hotel={hotel}
          hotelRoom={room}
          userType="INFLUENCER"
        />
      </div>
      <ViewCampaignInstructions
        campaign={campaign as any}
        userType="INFLUENCER"
      />
      <ViewCampaignBenefits benefits={benefits as any} userType="INFLUENCER" />
      {!isAlreadyAppliedDeal && (
        <InfluencerDealSelection
          campaign={campaign as any}
          deals={deals}
          hotel={hotel}
          dateRanges={
            (
              campaign?.dateRanges as { from: string; to: string }[] | undefined
            )?.map((range) => ({
              from: new Date(range.from),
              to: new Date(range.to),
            })) || []
          }
        />
      )}
      <ChatPopup
        campaign={campaign}
        hotel={hotel}
        chatId={chatData?.id as string}
        influencerId={campaign.selectedDeal?.influencerId as string}
      />
    </>
  );
}
