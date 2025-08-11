import { prisma } from "@/utils/db/db";
import { organizationProcedure } from "@/utils/procedures";
import { z } from "zod";
import { inferServerActionReturnData } from "zsa";

export const listHotelsForOrganization = organizationProcedure
  .input(
    z.object({
      currentPage: z.number(),
      query: z.string(),
    }),
  )
  .handler(async ({ ctx, input }) => {
    return await prisma.hotel.findMany({
      take: 10,
      skip: (input.currentPage - 1) * 10,
      where: {
        organizationId: ctx.organization.id,
        memberships: {
          some: {
            userId: ctx.user.id,
          },
        },
        name: {
          contains: input.query,
          mode: "insensitive",
        },
      },
      select: {
        name: true,
        id: true,
        imageUrl: true,
        _count: {
          select: {
            campaigns: true,
            memberships: true,
            rooms: true,
          },
        },
      },
    });
  });

export type ListHotelsForOrganizationType = inferServerActionReturnData<
  typeof listHotelsForOrganization
>;

export const countHotelsForOrganization = organizationProcedure
  .input(
    z.object({
      query: z.string(),
    }),
  )
  .handler(async ({ ctx, input }) => {
    let totalPages = 1;

    const count = await prisma.hotel.count({
      where: {
        organizationId: ctx.organization.id,
        memberships: {
          some: {
            userId: ctx.user.id,
          },
        },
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
