import { Heading, Hr, Section, Text, Link } from "@react-email/components";
import * as React from "react";
import { EmailBase } from "../components/email-base";

type OrganizationAcceptedEmailProps = {
  organizationName: string;
};
type Currency = "USD" | "EUR" | "GBP";

type BenefitType = {
  name: string;
  description: string;
  amount: number;
  price: number;
  currency: Currency;
};

type InfluencerCampaignAcceptedEmailProp = {
  infName: string;
  hotelName: string;
  hotelAddr: string;
  hotelEmail: string;
  hotelPhone: string;
  roomName: string;
  roomDesc: string;
  numOfNights: number;
  posts: number;
  reels: number;
  stories: number;
  infInstructions: string;
  contentType: string;
  dos: string;
  donts: string;
  tone: string;
  hashTags: string[];
  accountTags: string[];
  benefits: BenefitType[];
  contactEmail: string;
  inspirations: string[];
  dateRange: string;
};

// helper function that splits the dos and donts string based on '\n' and accounts for empty strings as well
// empty list means that there are no dos and donts and should not be rendered
function splitDosAndDonts(lst: string) {
  const temp = lst.split("\n");

  const splitList = temp.filter(
    (item) => item.trim().replace(/\n/g, "") !== "",
  );

  return splitList;
}

export function InfluencerCampaignAcceptedEmail(
  props: InfluencerCampaignAcceptedEmailProp,
) {
  const {
    infName, // string
    hotelName, // string
    hotelAddr, // string
    hotelEmail, // string
    hotelPhone, // string
    roomName, // string
    roomDesc, // string
    // roomAmeneties, // enum of room amenities
    numOfNights, // number
    posts, // number
    reels, // number
    stories, // number
    infInstructions, // string
    contentType, // string
    dos, // string
    donts, // string
    tone, // string
    hashTags, // string[]
    accountTags, // string[]
    benefits, // Benefit[]
    contactEmail,
    inspirations,
    dateRange, // string
  } = props;

  const dosList = splitDosAndDonts(dos);
  const dontsList = splitDosAndDonts(donts);

  return (
    <EmailBase preview={`Deal has been made with ${hotelName}`}>
      <Section className="mx-auto max-w-[600px] px-8">
        <Heading className="text-center font-bold text-black">
          CONGRATULATIONS {infName}! The deal with {hotelName} has been
          finalized!
        </Heading>

        <Hr className="max-w-md" />

        <Text className="text-center font-normal text-black">
          More details on the hotel and deal accepted below.
        </Text>

        {/* Hotel information */}
        <Section className="text-left">
          <Heading as="h2">Hotel Information</Heading>
          <Text className="pl-4">
            <strong>Name:</strong> {hotelName}
          </Text>
          <Text className="pl-4">
            <strong>Address:</strong> {hotelAddr}
          </Text>
          <Text className="pl-4">
            <strong>Email:</strong> {hotelEmail}
          </Text>
          <Text className="pl-4">
            <strong>Phone:</strong> {hotelPhone}
          </Text>
        </Section>

        <Hr className="max-w-md" />

        {/* information about the room */}
        <Section className="text-left">
          <Heading as="h2">Room Information</Heading>
          <Text className="pl-4">
            <strong>Room Name:</strong> {roomName}
          </Text>
          <Text className="pl-4">
            <strong>Room Description:</strong> {roomDesc}
          </Text>
          <Text className="pl-4">
            <strong>Number of Nights:</strong> {numOfNights}
          </Text>

          <Text className="pl-4">
            <strong>Date range:</strong> {dateRange}
          </Text>
        </Section>

        {/* Benefits if any provided: */}
        {benefits.length > 0 ? (
          <>
            <Hr className="max-w-md" />

            <Section className="text-left">
              <Heading as="h2">Benefits Information</Heading>
              {benefits.map((benefit) => (
                <Text className="pl-4" key={benefit.name}>
                  <strong>{benefit.name}:</strong> {benefit.description}
                  <br />
                  <strong>Quantity:</strong> {benefit.amount}
                </Text>
              ))}
            </Section>
          </>
        ) : null}

        <Hr className="max-w-md" />

        {/* information about the deal */}
        <Hr className="max-w-md" />
        <Section className="text-left">
          <Heading as="h2">Information on the Deal</Heading>
          <Text className="pl-4">
            <strong>Number of Posts for the deal:</strong> {posts}
          </Text>
          <Text className="pl-4">
            <strong>Number of Reels for the deal:</strong> {reels}
          </Text>
          <Text className="pl-4">
            <strong>Number of Stories for the deal:</strong> {stories}
          </Text>
        </Section>

        <Hr className="max-w-md" />

        {/* content guidelines: content type, content type for influencer, inspiration instruction for inf */}
        <Section className="text-left">
          <Heading as="h2">Content Guidelines</Heading>
          <Text className="pl-4">
            <strong>Type of Content:</strong> {contentType}
          </Text>

          {infInstructions.length > 0 ? (
            <Text className="pl-4">
              <strong>Instructions for Influencer:</strong> {infInstructions}
            </Text>
          ) : null}

          {/* display inspiration only if it exists */}
          {inspirations.length > 0 ? (
            <>
              <Text className="pl-4 underline">
                <strong>Inspirations:</strong>
              </Text>
              {inspirations.map((ins, index) => (
                <Link
                  key={`${ins}-${index}`}
                  href={ins}
                  target="_blank"
                  className="block break-all pb-2 pl-5 text-blue-600 underline"
                >
                  • {ins}
                </Link>
              ))}
            </>
          ) : null}

          <Text className="pl-4">
            For more questions please reach the hotel at{" "}
            <strong>{contactEmail}</strong>
          </Text>
        </Section>

        <Hr className="max-w-md" />

        {/* Posting guidelines: acts to tag, hashtags, dos donts and tone */}
        <Section className="text-left">
          <Heading as="h2">Posting Guidelines</Heading>
          {tone.length > 0 ? (
            <Text className="pl-4">
              <strong>Tone:</strong> {tone}
            </Text>
          ) : null}

          {dosList.length > 0 ? (
            <>
              <Heading as="h3" className="pl-4 underline">
                Do&apos;s
              </Heading>
              {dosList.map((doItem, index) => (
                <Text className="pl-5" key={index}>
                  • {doItem}
                </Text>
              ))}
            </>
          ) : null}

          {dontsList.length > 0 ? (
            <>
              <Heading as="h3" className="pl-4 underline">
                Don&apos;ts
              </Heading>
              {dontsList.map((dontItem, index) => (
                <Text className="pl-5" key={index}>
                  • {dontItem}
                </Text>
              ))}
            </>
          ) : null}

          {accountTags.length > 0 ? (
            <>
              <Heading as="h3" className="pl-4 underline">
                Accounts to tag
              </Heading>
              {accountTags.map((tag, index) => (
                <Text className="pl-5" key={`${tag}-${index}`}>
                  • {tag}
                </Text>
              ))}
            </>
          ) : null}

          {hashTags.length > 0 ? (
            <>
              <Heading as="h3" className="pl-4 underline">
                Hashtags to use
              </Heading>
              {hashTags.map((hashTag, index) => (
                <Text className="pl-5" key={`${hashTag}-${index}`}>
                  • {hashTag}
                </Text>
              ))}
            </>
          ) : null}
        </Section>
      </Section>
    </EmailBase>
  );
}

export default InfluencerCampaignAcceptedEmail;
