import {
  AccessStatus,
  AgeGroups,
  FollowerCounts,
  Interests,
} from "@prisma/client";
import { z } from "zod";

const userSchema = z.object({
  name: z.string().min(1, { message: "Please enter your name" }),
  email: z.string().email({ message: "Please enter a valid email" }),
});

const personalDataSchema = z.object({
  address: z.string().min(4, { message: "Address is too short" }),
  country: z.string().min(1, { message: "Country is required" }),
  state: z.string().optional(),
  nationality: z.string().min(1, { message: "Nationality is required" }),
  phone: z
    .string()
    .regex(/^\+?[1-9](\s*\d){4,14}$/, {
      message: "Please enter a valid phone number",
    })
    .min(5, { message: "Please enter a valid phone number" })
    .optional()
    .or(z.literal("")),
  location: z.string().min(1, { message: "Location is required" }),
  bio: z.string().min(10, { message: "Bio is too short" }),
  interests: z
    .array(z.custom<Interests>())
    .min(1, { message: "Please choose your interests!" }),
  instagram: z.string().min(1, { message: "Instagram is required" }),
});

// Nooon workers modify thse
const pricingSchema = z.object({
  post_price: z.coerce
    .number({
      required_error: "Price is required",
      invalid_type_error: "Price must be a number",
    })
    .gte(0, "Must be greater than or equal to 0"),
  reel_price: z.coerce
    .number({
      required_error: "Price is required",
      invalid_type_error: "Price must be a number",
    })
    .gte(0, "Must be greater than or equal to 0"),
  story_price: z.coerce
    .number({
      required_error: "Price is required",
      invalid_type_error: "Price must be a number",
    })
    .gte(0, "Must be greater than or equal to 0"),
  fake_followers: z.coerce
    .number({
      required_error: "Number is required",
      invalid_type_error: "Must be a number",
    })
    .min(0)
    .max(100),
  engagement_rate: z.coerce
    .number({
      required_error: "Number is required",
      invalid_type_error: "Must be a number",
    })
    .min(0)
    .max(100),
});

// Nooon workers modify thse
const audienceSchema = z.object({
  follower_count: z.custom<FollowerCounts>(),
  age_groups: z.array(z.nativeEnum(AgeGroups)),
  gender_split: z.number().min(0).max(100),
  open_location: z.array(z.string()),
  countries: z.array(z.string()).max(5),
  states: z.array(z.string()),
  cities: z.array(z.string()),
});

export const influencerFormSchema = z.object({
  userId: z.string().min(1),
  ...personalDataSchema.shape,
  ...pricingSchema.shape,
  ...audienceSchema.shape,
  ...userSchema.shape,
  status: z.nativeEnum(AccessStatus),
});

export const editInfluencerFormSchema = influencerFormSchema.extend({
  profile_picture: z.string().nullable(),
});
