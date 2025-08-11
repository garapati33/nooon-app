"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { editBenefitSchema, benefitFormSchema } from "@/schemas/benefitSchema";
import { prisma } from "@/utils/db/db";
import { hotelProcedure } from "@/utils/procedures";
import { z } from "zod";

/**
 * Creates new benefit, requires hotel membership
 */
export const newBenefitAction = hotelProcedure
  .input(benefitFormSchema)
  .handler(async ({ input }) => {
    const { ...benefitData } = input;

    await prisma.benefit.create({
      data: {
        ...benefitData,
      },
    });
    revalidatePath(`/dashboard/hotel/${input.hotelId}/benefits`);
  });

/**
 * Lists all benefits, requires hotel membership
 */
export const listBenefits = hotelProcedure
  .input(
    z.object({
      query: z.string(),
      currentPage: z.number(),
    }),
  )
  .handler(async ({ input }) => {
    return await prisma.benefit.findMany({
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
 * Counts all benefits, used for pagination, requires hotel membership
 */
export const countBenefits = hotelProcedure
  .input(
    z.object({
      query: z.string(),
    }),
  )
  .handler(async ({ input }) => {
    let totalPages = 1;
    const count = await prisma.benefit.count({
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

/**
 * Deletes benefit, requires hotel membership
 */
export const deleteBenefitAction = hotelProcedure
  .input(
    z.object({
      id: z.string().min(1),
    }),
  )
  .handler(async ({ input }) => {
    const benefitInCampaigns = await prisma.benefitToCampaign.findFirst({
      where: {
        benefitId: input.id,
      },
    });
    if (benefitInCampaigns) {
      throw new Error("Benefit is currently used in campaigns");
    }
    await prisma.benefit.delete({
      where: {
        id: input.id,
      },
    });

    revalidatePath(`/dashboard/hotel/${input.hotelId}/benefits`);
    redirect(`/dashboard/hotel/${input.hotelId}/benefits`);
  });

/**
 * Edits benefit, requires hotel membership
 */
export const editBenefitAction = hotelProcedure
  .input(editBenefitSchema)
  .handler(async ({ input, ctx }) => {
    const { id, ...rest } = input;

    await prisma.benefit.update({
      where: {
        id: id,
      },
      data: {
        ...rest,
      },
    });

    revalidatePath(`/dashboard/hotel/${ctx.hotel.id}/benefits`);
    redirect(`/dashboard/hotel/${ctx.hotel.id}/benefits`);
  });
