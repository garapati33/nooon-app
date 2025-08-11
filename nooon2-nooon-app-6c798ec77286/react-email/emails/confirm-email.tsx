import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { createLink } from "../utils/createLink";
import { EmailBase } from "../components/email-base";

const signUpLink = "/api/auth/confirm?token_hash={{ .TokenHash }}&type=signup";

// Mainly this component will be exported and copy pasted into supabase dashboard.
// Why? Because Supabase support for custom email templates for the built in auth is not flexible.
export function ConfirmEmailTemplate() {
  return (
    <EmailBase preview="Confirm your email address for Nooon App">
      <Text className="text-center text-lg text-foreground">
        YOU&apos;RE ALMOST THERE!
      </Text>
      <Heading className="text-center font-bold text-black">
        Confirm your signup
      </Heading>
      <Hr className="max-w-md" />
      <Text className="text-center font-normal text-black">
        Follow this link to confirm your email address:
      </Text>
      <Section className="text-center">
        <Button
          href={createLink(signUpLink)}
          target="_blank"
          className="bg-pink rounded-full px-8 py-3 text-center font-bold text-white"
        >
          CONFIRM YOUR E-MAIL ADDRESS
        </Button>
      </Section>
    </EmailBase>
  );
}

export default ConfirmEmailTemplate;
