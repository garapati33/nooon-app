import { z } from "zod";
import { MembershipRole } from "@prisma/client";

export const newHotelMembershipSchema = z.object({});

export const deleteHotelMembershipSchema = z.object({
  hotelId: z.string().min(1),
  userId: z.string().min(1),
});

export const hotelMembershipSchema = z.object({
  hotelId: z.string().min(1),
  userId: z.string().min(1),
  role: z.nativeEnum(MembershipRole).optional(),
});

export const hotelMemberQuerySchema = z.object({
  hotelId: z.string().min(1),
  currentPage: z.number(),
  query: z.string(),
});
