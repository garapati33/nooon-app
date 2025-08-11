import { z } from "zod";
import { MembershipRole } from "@prisma/client";

export const updateOrganizationMembershipSchema = z.object({
  userId: z.string().min(1),
  role: z.nativeEnum(MembershipRole),
});

export const addOrganizationMembershipSchema = z.object({
  email: z.string().email(),
  role: z.nativeEnum(MembershipRole),
});

export const organizationMemberQuerySchema = z.object({
  organizationId: z.string().min(1),
  currentPage: z.number(),
  query: z.string(),
});
