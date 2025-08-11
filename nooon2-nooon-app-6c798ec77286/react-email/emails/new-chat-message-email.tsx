import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { createLink } from "../utils/createLink";
import { getLink } from "@/utils/emails/utils";
import { EmailBase } from "../components/email-base";
import { get } from "http";
const LOGIN_PATH = "/sign-in";

export function NewChatMessageEmail(
  campaignName: string,
  changeMessage?: string,
) {
  return (
    <EmailBase preview="Your got a new message!">
      <Text className="text-center text-lg text-foreground">
        {campaignName}
      </Text>
      <Heading className="text-center font-bold text-black">
        You have received a new message
      </Heading>
      <Hr className="max-w-md" />
      {changeMessage && (
        <>
          <Text className="text-center font-normal text-black">
            The hotel has updated the campaign with the following changes:
          </Text>
          <Text
            className="text-left font-normal text-black"
            style={{ whiteSpace: "pre-line" }}
          >
            {changeMessage}
          </Text>
          <Hr className="max-w-md" />
        </>
      )}
      <Text className="text-center font-normal text-black">
        Click the button below to view and respond to the message.
      </Text>
      <Section className="text-center">
        <Button
          href={getLink(LOGIN_PATH)}
          target="_blank"
          className="bg-pink rounded-full px-8 py-3 text-center font-bold text-white"
        >
          Login to view message
        </Button>
      </Section>
    </EmailBase>
  );
}

export default NewChatMessageEmail;
