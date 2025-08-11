import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Benefit, BenefitToCampaign, Campaign } from "@prisma/client";
import { MatchingInfluencerRow } from "./MatchingInfluencerRow";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listMatchingInfluencers } from "@/actions/campaign/workerCampaignActions";
import { SetCampaignStatus } from "./SetCampaignStatus";
import { SendNudgeEmails } from "./SendNudgeEmailsInfluencers";

export async function MatchingInfluencersTable({
  campaign,
  roomPrice,
  benefits,
  hotelName,
}: {
  campaign: Campaign;
  roomPrice: number;
  benefits: (BenefitToCampaign & { benefit: Benefit })[];
  hotelName: string;
}) {
  const [influencers, error] = await listMatchingInfluencers({
    campaignId: campaign.id,
    age_group: campaign.age_group,
    follower_count: campaign.follower_count,
    currentPage: 0,
  });

  if (!influencers || error) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <p>Create deals for matching influencers</p>
          <div className="flex items-center gap-2">
            <SendNudgeEmails 
              campaignId={campaign.id} 
              hotelName={hotelName} 
            />
            <SetCampaignStatus campaignId={campaign.id} status="MATCHING" />
          </div>
        </CardTitle>
        <CardDescription>
          These influencers match the criteria for the campaign target audience.
          <br />
          Please set the campaign status to MATCHING, when you start creating
          deals for influencers.
          <br />
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead></TableHead>
              <TableHead className="w-40"></TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Followers</TableHead>
              <TableHead>Deals?</TableHead>
              <TableHead>Has applied</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {influencers.map((influencer) => (
              <MatchingInfluencerRow
                key={influencer.id}
                roomPrice={roomPrice}
                influencer={influencer}
                campaign={campaign}
                hotelName={hotelName}
                benefits={benefits}
              />
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
