import { Currencies, RoomAmenities } from "@prisma/client";
import { z } from "zod";

export const hotelRoomSchema = z.object({
  name: z.string().min(1),
  pricePerNight: z.coerce
    .number({
      required_error: "Price is required",
      invalid_type_error: "Price must be a number",
    })
    .gte(0, "Must be greater than or equal to 0"),
  currency: z.nativeEnum(Currencies),
  description: z.string().min(1),
  ameneties: z.nativeEnum(RoomAmenities).array(),
  imageUrl: z.array(z.string()).optional(), // TODO: fix this ?
  isOnboarding: z.boolean().optional(),
  amenities: z.nativeEnum(RoomAmenities).array().optional(),
});

export const editHotelRoomSchema = hotelRoomSchema.extend({
  roomId: z.string().min(1),
});
