import { prisma } from "@/utils/db/db";
import { organizationProcedure } from "@/utils/procedures";
import { z } from "zod";
import { inferServerActionReturnData } from "zsa";

export const listOrganizationMembers = organizationProcedure
  .input(
    z.object({
      currentPage: z.number(),
      query: z.string(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    const members = await prisma.organizationMembership.findMany({
      take: 10,
      skip: (input.currentPage - 1) * 10,
      where: {
        organizationId: input.organizationId,
        user: {
          user: {
            name: {
              contains: input.query || "",
              mode: "insensitive",
            },
          },
        },
      },
      include: {
        user: {
          select: {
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

export type ListOrganizationMembersType = inferServerActionReturnData<
  typeof listOrganizationMembers
>;

export const countOrganizationMembers = organizationProcedure
  .input(
    z.object({
      query: z.string(),
    }),
  )
  .handler(async ({ input }) => {
    let totalPages = 1;

    const count = await prisma.organizationMembership.count({
      where: {
        organizationId: input.organizationId,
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
