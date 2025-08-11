import { getWorkerCampaignById } from "@/actions/campaign/workerCampaignActions";
import { Stepper } from "@/components/stepper";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { CampaignSelectedInfluecer } from "@/features/hotels/components/campaigns/ViewCampaign/CampaignSelectedInfluencer";
import { InfluencerUploadedContent } from "@/features/hotels/components/campaigns/ViewCampaign/InfluencerUploadedContent";
import { Dates } from "@/features/hotels/components/campaigns/ViewCampaign/Dates";
import { MatchingInfluencersTable } from "@/features/hotels/components/campaigns/ViewCampaign/MatchingInfluencers";
import { PersonalizedContentDeal } from "@/features/hotels/components/campaigns/ViewCampaign/PersonalizedContentDeal";
import { ViewCampaignAudience } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignAudience";
import { ViewCampaignBasicInfo } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignBasicInfo";
import { ViewCampaignBenefits } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignBenefits";
import { ViewCampaignRoomImages } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignRoomImages";
import { WorkerCampaignActions } from "@/features/hotels/components/campaigns/ViewCampaign/WorkerCampaignActions";
import { campaignStatusStepsWithLabels } from "@/lib/common/stepperSteps";
import { PageProps } from "@/lib/types/page-props";
import { Suspense } from "react";
import { ViewCampaignInstructions } from "@/features/hotels/components/campaigns/ViewCampaign/ViewCampaignInstructions";
import { Campaign } from "@prisma/client";
/**
 * Campaign View For Nooon Workers
 */
export default async function WorkerCampaignIdPage({
  params,
}: PageProps<["campaignId"]>) {
  const [data, error] = await getWorkerCampaignById({
    campaignId: params.campaignId,
  });
  if (!data || error) return null;

  const { benefits, hotel, room, selectedDeal, ...campaign } = data;
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Campaign Name: {campaign.name}</CardTitle>
        </CardHeader>
      </Card>
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Content Requirements</CardTitle>
        </CardHeader>
      </Card>
      <Stepper
        currentStep={campaign.status}
        steps={campaignStatusStepsWithLabels}
      />
      {campaign.status !== "INTERNAL" && campaign.status !== "MATCHING" && (
        <WorkerCampaignActions
          campaignId={campaign.id}
          campaignStatus={campaign.status}
          dealId={selectedDeal?.id}
        />
      )}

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
      <InfluencerUploadedContent
        images={selectedDeal?.imageUrls || []}
        userType="WORKER"
      />
      <div className="flex gap-4">
        <ViewCampaignRoomImages hotelRoomImages={room.imageUrl ?? []} />
        <ViewCampaignBasicInfo
          campaign={campaign as Campaign}
          hotel={hotel}
          hotelRoom={room}
        />
      </div>
      <ViewCampaignInstructions campaign={campaign as Campaign} />
      <ViewCampaignBenefits benefits={benefits} />
      <ViewCampaignAudience campaign={campaign as Campaign} />

      {(campaign.status === "INTERNAL" || campaign.status === "MATCHING") && (
        <Suspense fallback={<div>loading...</div>}>
          <MatchingInfluencersTable
            campaign={campaign as Campaign}
            roomPrice={room.pricePerNight}
            benefits={benefits}
            hotelName={hotel.name}
          />
        </Suspense>
      )}
    </>
  );
}
