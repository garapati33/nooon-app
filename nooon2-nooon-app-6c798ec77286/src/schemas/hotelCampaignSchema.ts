import {
  AgeGroups,
  FollowerCounts,
  Interests,
  Benefit,
  CampaignStatus,
  ContentType,
} from "@prisma/client";
import { z } from "zod";

export const hotelCampaignSchema = z.object({
  name: z.string().min(1),
  interests: z.nativeEnum(Interests).array(),
  age_group: z.nativeEnum(AgeGroups).array(),
  follower_count: z.nativeEnum(FollowerCounts).array(),
  hotelRoomId: z.string().min(1),
  benefits: z.array(z.custom<Benefit>()),
  isOnboarding: z.boolean().optional(),
  // TODO: In the future you can select range(s) of dates
  booking_window_from: z.date(),
  booking_window_to: z.date(),
  // Instructions
  instructions_influencer: z.string().min(1),
  instructions_nooon: z.string().min(1, "Booking instructions are required"),
  // Target audience
  gender_split: z.number().nonnegative().nullable(),
  open_location: z.array(z.string()),
  countries: z
    .array(z.string())
    .max(5, { message: "No more than 5 countries" })
    .optional(),
  max_nights: z.coerce
    .number({
      required_error: "Price is required",
      invalid_type_error: "Price must be a number",
    })
    .gte(0, "Must be greater than or equal to 0")
    .lte(5, "Max 5"),
  cities: z
    .array(z.string())
    .max(5, { message: "Enter between 1 to 5 cities" }),
  campaignId: z.string().optional(),
  status: z.nativeEnum(CampaignStatus),
  dateRanges: z
    .array(
      z.object({
        from: z.date(),
        to: z.date(),
      }),
    )
    .min(1, "At least one date range must be selected"),
  contentType: z.nativeEnum(ContentType),
  inspiration_urls: z.array(z.string()).default([]),
  instagram_story_url: z.string().optional(),
  postingGuidelines: z.object({
    accountsToTag: z.string().optional(),
    hashtags: z.string().optional(),
    dos: z.string().optional(),
    donts: z.string().optional(),
    tone: z.string().optional(),
  }),
  hotelContactEmail: z.string().email("Invalid email address"),
});
