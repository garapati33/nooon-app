"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  deleteHotelSchema,
  editHotelSchema,
  newHotelSchema,
} from "@/schemas/hotelSchema";
import { prisma } from "@/utils/db/db";
import {
  authedProcedure,
  hotelProcedure,
  organizationAdminProcedure,
  organizationProcedure,
} from "@/utils/procedures";
import { z } from "zod";
import { updateOnboardingStage } from "../onboardingActions";

// Extend organization procedure
export const newHotelAction = organizationAdminProcedure
  .input(
    z.object({
      ...newHotelSchema.shape,
      isOnboarding: z.boolean().optional().default(false),
    }),
  )
  .handler(async ({ input, ctx }) => {
    const { isOnboarding, ...hotelData } = input;

    const createdHotel = await prisma.hotel.create({
      data: {
        ...hotelData,
      },
    });

    // Create automatic membership for the user
    if (createdHotel) {
      await prisma.hotelMembership.create({
        data: {
          hotelId: createdHotel.id,
          userId: ctx.user.id,
          role: "ADMIN",
        },
      });
    }
    if (isOnboarding) {
      await updateOnboardingStage({
        stage: "HOTEL_CREATED",
      });
      const updated = await prisma.organizationUser.update({
        where: {
          userId: ctx.user.id,
        },
        data: {
          onboardingHotelId: createdHotel.id,
        },
      });
      redirect(`/onboarding`);
    } else {
      redirect("/dashboard/hotels");
    }
  });

// Extend hotel procedure
export const editHotelAction = hotelProcedure
  .input(editHotelSchema)
  .handler(async ({ input }) => {
    const { hotelId, ...rest } = input;
    await prisma.hotel.update({
      where: {
        id: hotelId,
      },
      data: {
        ...rest,
      },
    });

    revalidatePath("/dashboard/hotels");
    return { success: true };

  });

// Extend hotel procedure
export const deleteHotelAction = hotelProcedure
  .input(deleteHotelSchema)
  .handler(async ({ input }) => {
    // TODO: validation needed that user is allowed to delete?
    await prisma.$transaction(async (prisma) => {
      await prisma.hotel.delete({
        where: {
          id: input.id,
        },
      });

      await prisma.hotelMembership.deleteMany({
        where: {
          hotelId: input.id,
        },
      });
    });

    revalidatePath("/dashboard/hotels");
    redirect("/dashboard/hotels");
  });

/**
 * Get hotel by id
 */
export const getHotelById = hotelProcedure.handler(async ({ input }) => {
  return await prisma.hotel.findFirst({
    where: {
      id: input.hotelId,
    },
    include: {
      organization: true,
      _count: {
        select: {
          benefits: true,
          campaigns: true,
          memberships: true,
          rooms: true,
        },
      },
    },
  });
});

export const getHotelsByMember = authedProcedure
  .createServerAction()
  .handler(async ({ ctx }) => {
    return await prisma.hotel.findMany({
      where: {
        memberships: {
          some: {
            userId: ctx.user.id,
          },
        },
      },
      select: {
        id: true,
        name: true,
      },
    });
  });

export const listHotelRoomsAndBeneftis = hotelProcedure
  .input(
    z.object({
      hotelId: z.string(),
    }),
  )
  .handler(async ({ input }) => {
    return await prisma.hotel.findFirst({
      where: {
        id: input.hotelId,
      },
      select: {
        benefits: true,
        rooms: true,
      },
    });
  });
