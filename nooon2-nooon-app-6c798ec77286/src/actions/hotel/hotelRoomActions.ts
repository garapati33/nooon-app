"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/utils/db/db";
import { hotelProcedure } from "@/utils/procedures";
import { hotelRoomSchema } from "@/schemas/hotelRoomSchema";
import { editHotelRoomSchema } from "@/schemas/hotelRoomSchema";
import { z } from "zod";
import { updateOnboardingStage } from "../onboardingActions";
import { getUserSubscription } from "@/utils/stripe/subscription";
import { canAddNewRoom } from "@/utils/stripe/subscription-limits";

/**
 * Create a new room, requires hotel membership
 */
export const newHotelRoomAction = hotelProcedure
  .input(hotelRoomSchema)
  .handler(async ({ input, ctx }) => {
    const subscription = await getUserSubscription(ctx.hotel.id);
    const currentRoomCount = await prisma.hotelRoom.count({
      where: { hotelId: ctx.hotel.id },
    });
    if (!canAddNewRoom(subscription, ctx.hotel, currentRoomCount)) {
      return Promise.reject(
        new Error(
          "Room limit reached. Please upgrade your plan or enable custom plan.",
        ),
      );
    }

    const { isOnboarding, amenities, ...roomData } = input;

    await prisma.hotelRoom.create({
      data: {
        ...roomData,
        ameneties: amenities || [],
      },
    });

    if (isOnboarding) {
      await updateOnboardingStage({
        stage: "ROOM_CREATED",
      });
    } else {
      revalidatePath(`/dashboard/hotel/${ctx.hotel.id}/rooms`);
    }
  });

/**
 * Edit an existing room, requires hotel membership
 */
export const editHotelRoomAction = hotelProcedure
  .input(editHotelRoomSchema)
  .handler(async ({ input, ctx }) => {
    const { roomId, ...rest } = input;

    await prisma.hotelRoom.update({
      where: {
        id: roomId,
      },
      data: {
        ...rest,
      },
    });

    revalidatePath(`/dashboard/hotel/${ctx.hotel.id}/rooms`);
    redirect(`/dashboard/hotel/${ctx.hotel.id}/rooms`);
  });

/**
 * Deletes existing room, requires hotel membership
 */
export const deleteHotelRoomAction = hotelProcedure
  .input(
    z.object({
      id: z.string().min(1),
    }),
  )
  .handler(async ({ input, ctx }) => {
    await prisma.hotelRoom.delete({
      where: {
        id: input.id,
      },
    });

    revalidatePath(`/dashboard/hotel/${ctx.hotel.id}/rooms`);
    redirect(`/dashboard/hotel/${ctx.hotel.id}/rooms`);
  });

/**
 * List all hotel rooms, requires hotel membership
 */
export const listHotelRooms = hotelProcedure
  .input(
    z.object({
      query: z.string(),
      currentPage: z.number(),
    }),
  )
  .handler(async ({ input }) => {
    return await prisma.hotelRoom.findMany({
      take: 10,
      skip: (input.currentPage - 1) * 10,
      where: {
        hotelId: input.hotelId,
        name: {
          contains: input.query,
          mode: "insensitive",
        },
      },
    });
  });

/**
 * Count  hotel rooms, requires hotel membership
 */
export const countHotelRooms = hotelProcedure
  .input(
    z.object({
      query: z.string(),
    }),
  )
  .handler(async ({ input }) => {
    let totalPages = 1;

    const count = await prisma.hotelRoom.count({
      where: {
        hotelId: input.hotelId,
        name: {
          contains: input.query,
          mode: "insensitive",
        },
      },
    });

    if (count && count > 10) {
      totalPages = Math.ceil(count / 10);
    }

    return totalPages;
  });
