import { z } from "zod";

export const createDealsSchema = z.object({
  campaignId: z.string(),
  hotelName: z.string(), // For the email sent to influencer
  influencerEmail: z.string().email(), // For sending email to influencer
  deals: z.array(
    z
      .object({
        influencerId: z.string(),
        campaignId: z.string(),
        nights: z.number(),
        posts: z.coerce
          .number({
            required_error: "Price is required",
            invalid_type_error: "Price must be a number",
          })
          .gte(0, "Must be greater than or equal to 0"),
        reels: z.coerce
          .number({
            required_error: "Price is required",
            invalid_type_error: "Price must be a number",
          })
          .gte(0, "Must be greater than or equal to 0"),
        stories: z.coerce
          .number({
            required_error: "Price is required",
            invalid_type_error: "Price must be a number",
          })
          .gte(0, "Must be greater than or equal to 0"),
      })
      .refine((data) => data.posts > 0 || data.reels > 0 || data.stories > 0, {
        message:
          "Please fill in deal requirements for each length of stay before submitting!",
      }),
  ),
});
