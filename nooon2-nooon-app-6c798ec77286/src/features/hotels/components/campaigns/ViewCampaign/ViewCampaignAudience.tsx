import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { translateAgeGroups } from "@/features/influencers/utils/enumAgeGroups";
import { getFollowerCountDescription } from "@/features/influencers/utils/enumFollowerCount";
import { Campaign } from "@prisma/client";

type ViewCampaignAudienceProps = { campaign: Campaign };

export function ViewCampaignAudience(props: ViewCampaignAudienceProps) {
  const { campaign } = props;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Audience</CardTitle>
        <CardDescription>Target audience for this campaign.</CardDescription>
      </CardHeader>
      <CardContent className="grid max-w-4xl gap-6 md:grid-cols-3">
        <div>
          <Label>FOLLOWER COUNT:</Label>
          {campaign.follower_count.map((count) => (
            <p key={count} className="text-sm">
              {getFollowerCountDescription(count)}
            </p>
          ))}
        </div>
        <div>
          <Label>AGE GROUPS:</Label>
          {campaign.age_group.map((group) => (
            <p key={group} className="text-sm">
              {translateAgeGroups(group)}
            </p>
          ))}
        </div>
        <div>
          <Label>GENDER SPLIT:</Label>
          {campaign.gender_split && (
            <>
              <p className="text-sm">FEMALE: {campaign.gender_split} %</p>
              <p className="text-sm">MEN: {100 - campaign?.gender_split} %</p>
            </>
          )}
        </div>
        <div>
          <Label>OPEN LOCATION:</Label>
          <div className="text-sm">
            {campaign.open_location.join(", ") ?? ""}
          </div>
        </div>
        <div>
          <Label>COUNTRIES:</Label>
          <div className="text-sm">{campaign.countries.join(", ") ?? ""}</div>
        </div>
        <div>
          <Label>CITIES:</Label>
          <div className="text-sm">{campaign.cities.join(", ") ?? ""}</div>
        </div>
      </CardContent>
    </Card>
  );
}
