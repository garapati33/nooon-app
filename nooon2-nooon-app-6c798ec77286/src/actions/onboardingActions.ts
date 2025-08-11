"use server";

import { OnboardingStage, prisma } from "@/utils/db/db";
import { authedProcedure } from "@/utils/procedures";
import { z } from "zod";
import { ZSAError } from "zsa";

export const updateOnboardingStage = authedProcedure
  .createServerAction()
  .input(
    z.object({
      stage: z.nativeEnum(OnboardingStage),
    }),
  )
  .handler(async ({ input, ctx }) => {
    const user = await prisma.user.findUnique({
      where: { id: ctx.user.id },
      select: { userType: true },
    });

    if (user?.userType !== "ORGANIZATION_USER") {
      throw new ZSAError(
        "FORBIDDEN",
        "Only organization users can update onboarding stage.",
      );
    }

    const updated = await prisma.organizationUser.update({
      where: {
        userId: ctx.user.id,
      },
      data: {
        onboardingStage: input.stage,
        onboardingCompleted: input.stage === "COMPLETED",
      },
    });

    return updated;
  });

export const getOnboardingStatus = authedProcedure
  .createServerAction()
  .handler(async ({ ctx }) => {
    const orgUser = await prisma.organizationUser.findFirst({
      where: {
        userId: ctx.user.id,
      },
      select: {
        onboardingStage: true,
        onboardingCompleted: true,
        onboardingHotelId: true,
      },
    });
    return orgUser;
  });

export const skipOnboarding = authedProcedure
  .createServerAction()
  .handler(async ({ ctx }) => {
    if (process.env.NODE_ENV === "production") {
      throw new ZSAError("FORBIDDEN", "Cannot skip onboarding in production.");
    }

    const updated = await prisma.organizationUser.update({
      where: {
        userId: ctx.user.id,
      },
      data: {
        onboardingStage: "COMPLETED",
        onboardingCompleted: true,
      },
    });

    return updated;
  });

export const resetOnboarding = authedProcedure
  .createServerAction()
  .handler(async ({ ctx }) => {
    if (process.env.NODE_ENV === "production") {
      throw new ZSAError("FORBIDDEN", "Cannot reset onboarding in production.");
    }

    const updated = await prisma.organizationUser.update({
      where: {
        userId: ctx.user.id,
      },
      data: {
        onboardingStage: "NEW_ACCOUNT",
        onboardingCompleted: false,
      },
    });

    return updated;
  });

export const handleOnboardingSkip = authedProcedure
  .createServerAction()
  .handler(async ({ ctx }) => {
    const updated = await prisma.organizationUser.update({
      where: {
        userId: ctx.user.id,
      },
      data: {
        onboardingStage: "COMPLETED",
        onboardingCompleted: true,
      },
    });

    return updated;
  });
