import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { createLink } from "../utils/createLink";
import { EmailBase } from "../components/email-base";

export function InfluencerAcceptedEmail() {
  return (
    <EmailBase preview="Your profile has been accepted!">
      <Text className="text-center text-lg text-foreground">
        CONGRATULATIONS!
      </Text>
      <Heading className="text-center font-bold text-black">
        Your profile has been accepted!
      </Heading>
      <Hr className="max-w-md" />
      <Text className="text-center font-normal text-black">
        Welcome to nooon! You can now start using our platform. We&apos;ll
        create deals with matching hotels for you, and you can apply to the ones
        that suit you best.
      </Text>
      <Section className="text-center">
        <Button
          href={createLink("/dashboard/influencer/deals")}
          target="_blank"
          className="bg-pink rounded-full px-8 py-3 text-center font-bold text-white"
        >
          START NOW
        </Button>
      </Section>
    </EmailBase>
  );
}

export default InfluencerAcceptedEmail;
