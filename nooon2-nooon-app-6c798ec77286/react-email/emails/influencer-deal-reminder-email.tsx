import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { createLink } from "../utils/createLink";
import { EmailBase } from "../components/email-base";

type ReminderEmailProps = {
  campaignId: string;
  hotelName: string;
  remainingInfluencersCount: number; // number of others who haven’t applied
};

export function InfluencerDealReminderEmail(props: ReminderEmailProps) {
  const { campaignId, hotelName, remainingInfluencersCount } = props;
  const dealUrl = createLink(`/dashboard/influencer/deals/${campaignId}`);

  // Build urgency line based on count
  const urgencyLine =
    remainingInfluencersCount > 0
      ? `Only you and ${remainingInfluencersCount} other influencers haven’t applied yet — spots fill fast.`
      : `You’re one of the few who haven’t applied yet — don’t miss out.`;

  return (
    <EmailBase
      preview={`Quick reminder: Apply for your deal with ${hotelName}`}
    >
      <Text className="text-center text-lg font-semibold text-foreground">
        Opportunity still open
      </Text>

      <Heading className="text-center font-bold text-black">
        Reminder: Collaboration with {hotelName}
      </Heading>

      <Hr className="max-w-md mx-auto" />

      <Text className="text-center font-normal text-black">
        You’ve been offered a collaboration with <strong>{hotelName}</strong>.{" "}
        {urgencyLine}
      </Text>

      <Section className="text-center">
        <Button
          href={dealUrl}
          target="_blank"
          className="bg-pink rounded-full px-8 py-3 text-center font-bold text-white"
        >
          APPLY NOW
        </Button>
      </Section>

      <Text className="text-center text-sm text-muted-foreground">
        If the button doesn’t work, copy and paste the link below into your browser:
      </Text>
      <Text className="text-center text-xs break-words">
        {dealUrl}
      </Text>
    </EmailBase>
  );
}

export default InfluencerDealReminderEmail;
