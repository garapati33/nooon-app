"use server";

import { MembershipRole, prisma } from "@/utils/db/db";
import { hotelProcedure, hotelAdminProcedure } from "@/utils/procedures";
import {
  hotelMembershipSchema,
  deleteHotelMembershipSchema,
} from "@/schemas/hotelMembershipSchema";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { inferServerActionReturnData } from "zsa";

/**
 * Deletes hotel member, requires hotel membership
 */
export const deleteHotelMembershipAction = hotelAdminProcedure
  .input(deleteHotelMembershipSchema)
  .handler(async ({ input, ctx }) => {
    await prisma.hotelMembership.delete({
      where: {
        userId_hotelId: {
          hotelId: input.hotelId,
          userId: input.userId,
        },
      },
    });

    revalidatePath(`/dashboard/hotel/${ctx.hotel.id}/members`);
    redirect(`/dashboard/hotel/${ctx.hotel.id}/members`);
  });

/**
 * Lists hotel members, requires hotel membership
 */
export const listHotelMembers = hotelProcedure
  .input(
    z.object({
      currentPage: z.number(),
      query: z.string(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    const members = await prisma.hotelMembership.findMany({
      take: 10,
      skip: (input.currentPage - 1) * 10,
      where: {
        hotelId: input.hotelId,
        user: {
          user: {
            name: {
              contains: input.query,
              mode: "insensitive",
            },
          },
        },
      },
      include: {
        user: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    return {
      members,
      ctx,
    };
  });

export type ListHotelMembersType = inferServerActionReturnData<
  typeof listHotelMembers
>;

export const countHotelMembers = hotelProcedure
  .input(
    z.object({
      query: z.string(),
    }),
  )
  .handler(async ({ input }) => {
    let totalPages = 1;

    const count = await prisma.hotelMembership.count({
      where: {
        hotelId: input.hotelId,
        user: {
          user: {
            name: {
              contains: input.query || "",
              mode: "insensitive",
            },
          },
        },
      },
    });

    if (count && count > 10) {
      totalPages = Math.ceil(count / 10);
    }

    return totalPages;
  });

export const listPossibleHotelMembers = hotelProcedure.handler(
  async ({ ctx }) => {
    const members = await prisma.organizationMembership.findMany({
      where: {
        organizationId: ctx.hotel.organizationId,
      },
      include: {
        user: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    const hotelMemberships = await prisma.hotelMembership
      .findMany({
        where: {
          hotelId: ctx.hotel.id,
        },
      })
      .then((memberships) =>
        memberships.map((membership) => membership.userId),
      );

    return members.filter(
      (member) => !hotelMemberships.includes(member.userId),
    );
  },
);

export type ListPossibleHotelMembersType = inferServerActionReturnData<
  typeof listPossibleHotelMembers
>;

/**
 * By default, add new member as role === "MEMBER" -> User can change it in the table after
 */
export const addHotelMemberAction = hotelAdminProcedure
  .input(hotelMembershipSchema)
  .handler(async ({ input }) => {
    await prisma.hotelMembership.create({
      data: {
        userId: input.userId,
        hotelId: input.hotelId,
        role: MembershipRole.MEMBER,
      },
    });

    revalidatePath(`/dashboard/hotel/${input.hotelId}/members`);
  });

export const updateHotelMemberAction = hotelAdminProcedure
  .input(hotelMembershipSchema)
  .handler(async ({ input }) => {
    await prisma.hotelMembership.update({
      where: {
        userId_hotelId: {
          userId: input.userId,
          hotelId: input.hotelId,
        },
      },
      data: {
        role: input.role,
      },
    });

    revalidatePath(`/dashboard/hotel/${input.hotelId}/members`);
  });
