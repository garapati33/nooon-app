import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { createLink } from "../utils/createLink";
import { EmailBase } from "../components/email-base";

type OrganizationAcceptedEmailProps = {
  organizationName: string;
};

export function OrganizationAcceptedEmail(
  props: OrganizationAcceptedEmailProps,
) {
  const { organizationName } = props;

  return (
    <EmailBase
      preview={`Your organization ${organizationName} has been accepted.`}
    >
      <Text className="text-center text-lg text-foreground">
        CONGRATULATIONS!
      </Text>
      <Heading className="text-center font-bold text-black">
        Your organization: {organizationName} has been accepted!
      </Heading>
      <Hr className="max-w-md" />
      <Text className="text-center font-normal text-black">
        You can now start to manage your hotels. Create campaigns, benefits,
        rooms and gain influencers.
      </Text>
      <Section className="text-center">
        <Button
          href={createLink("/dashboard/hotels")}
          target="_blank"
          className="bg-pink rounded-full px-8 py-3 text-center font-bold text-white"
        >
          START NOW
        </Button>
      </Section>
    </EmailBase>
  );
}

export default OrganizationAcceptedEmail;
