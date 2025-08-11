import { AccessStatus } from "@/utils/db/db";
import { z } from "zod";

export const newOrganizationSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
});

export const deleteOrganizationMembershipSchema = z.object({
  organizationId: z.string().min(1),
  userId: z.string().min(1),
});

export const editOrganizationStatusSchema = z.object({
  id: z.string().min(1),
  status: z.nativeEnum(AccessStatus).optional(),
});
