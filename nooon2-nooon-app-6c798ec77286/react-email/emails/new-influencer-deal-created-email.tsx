import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { createLink } from "../utils/createLink";
import { EmailBase } from "../components/email-base";

type NewInfluencerDealCreatedEmailProps = {
  campaignId: string;
  hotelName: string;
};

export function NewInfluencerDealCreatedEmail(
  props: NewInfluencerDealCreatedEmailProps,
) {
  const { campaignId, hotelName } = props;

  return (
    <EmailBase preview="New deal has been created for you!">
      <Text className="text-center text-lg text-foreground">
        A NEW DEAL AWAITS
      </Text>
      <Heading className="text-center font-bold text-black">
        New deal has been created for you!
      </Heading>
      <Hr className="max-w-md" />
      <Text className="text-center font-normal text-black">
        You can now apply for collaboration with {hotelName}!
      </Text>
      <Section className="text-center">
        <Button
          href={createLink(`/dashboard/influencer/deals/${campaignId}`)}
          target="_blank"
          className="bg-pink rounded-full px-8 py-3 text-center font-bold text-white"
        >
          VIEW DEAL
        </Button>
      </Section>
    </EmailBase>
  );
}

export default NewInfluencerDealCreatedEmail;
