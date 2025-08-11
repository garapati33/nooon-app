import { z } from "zod";
import { Currencies } from "@prisma/client";

export const benefitFormSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.coerce
    .number({
      required_error: "Price is required",
      invalid_type_error: "Price must be a number",
    })
    .gte(0, "Must be greater than or equal to 0"),
  currency: z.nativeEnum(Currencies),
  imageUrl: z.string().optional(),
});

export const editBenefitSchema = benefitFormSchema.extend({
  id: z.string().min(1),
});
