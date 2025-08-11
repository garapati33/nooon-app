import { z } from "zod";

const phoneRegex = /^\+?[1-9](\s*\d){4,14}$/;
export const hotelFormSchema = z.object({
  name: z.string().min(1, { message: "Hotel name is required" }),
  organizationId: z.string().min(1),
  description: z.string(),
  phone: z.string().regex(phoneRegex, {
    message: "Phone number must include the country code and be valid",
  }),
  email: z.string().email({ message: "Please enter a valid email address" }),
  instagramUrl: z.string().url().optional().or(z.literal("")),
  websiteUrl: z.string().url().optional().or(z.literal("")),
  rating: z.string(),
  country: z.string().min(1, { message: "Country is required" }),
  state: z.string().optional(),
  city: z.string().optional(),
  address: z.string().min(1, { message: "Address is required" }),
  hashtags: z.string().optional(),
  handles: z.string().optional(),
});

export const newHotelSchema = hotelFormSchema.extend({
  imageUrl: z.string().nullable(),
  id: z.string().min(1).optional(),
});

export const editHotelSchema = hotelFormSchema.extend({
  imageUrl: z.string().nullable(),
});

export const deleteHotelSchema = z.object({
  id: z.string().min(1),
});
