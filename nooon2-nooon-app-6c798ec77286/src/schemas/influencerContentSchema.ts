import { InstaContentType } from "@prisma/client";
import { z } from "zod";

export const influencerContentSchema = z.object({
  contents: z.array(
    z.object({
      url: z.string().url(),
      type: z.nativeEnum(InstaContentType),
      mediaId: z.string().optional(),
    }),
  ),
});
