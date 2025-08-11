import { ZSAError, createServerActionProcedure } from "zsa";
import { createClient } from "./supabase/server";
import { prisma } from "./db/db";
import { MembershipRole } from "@prisma/client";
import { z } from "zod";

/**
 * Procedure for requiring current user details.
 * Make sure to use this procedure, if the action you're making, requires basic authentication.
 * Influecers, workers, organization members and hotel members all require this.
 */
export const authedProcedure = createServerActionProcedure().handler(
  async () => {
    const supabase = createClient();
    const { data, error } = await supabase.auth.getUser();

    if (error || !data) {
      throw new ZSAError("NOT_AUTHORIZED", "Authentication failed.");
    }

    return {
      user: data.user,
    };
  },
);

/**
 * Extends authedProcedure -> if current (authorized user) has access to current hotel, eg. is a member
 * or is an influencer with an active deal
 */
export const hotelProcedure = createServerActionProcedure(authedProcedure)
  .input(
    z.object({
      hotelId: z.string(),
    }),
  )
  .handler(async ({ ctx, input }) => {
    const hotel = await prisma.hotel.findFirst({
      where: {
        id: input.hotelId,
      },
      include: {
        memberships: { where: { userId: ctx.user.id } },
        organization: true,
        campaigns: {
          include: {
            deals: {
              where: {
                influencer: {
                  userId: ctx.user.id,
                },
              },
            },
          },
        },
      },
    });

    if (!hotel) {
      throw new ZSAError("NOT_FOUND", "Hotel not found.");
    }

    // if (hotel.organization.status !== "ACCEPTED") {
    //   throw new ZSAError("FORBIDDEN", "Organization awaiting approval.");
    // }

    // Check if user is either a hotel member OR an influencer with a deal
    const role = hotel.memberships[0]?.role;
    const hasActiveDeal = hotel.campaigns.some(
      (campaign) => campaign.deals.length > 0,
    );

    if (!role && !hasActiveDeal) {
      throw new ZSAError("NOT_AUTHORIZED", "You are not authorized.");
    }

    return {
      ...ctx,
      hotel,
      role: role,
    };
  })
  .createServerAction();

export const hotelAdminProcedure = createServerActionProcedure(authedProcedure)
  .input(
    z.object({
      hotelId: z.string().min(1),
    }),
  )
  .handler(async ({ ctx, input }) => {
    const userHasAccessToHotel = await prisma.hotel.findFirst({
      where: {
        id: input.hotelId,
        memberships: {
          some: {
            userId: ctx.user?.id,
            role: MembershipRole.ADMIN,
          },
        },
      },
    });

    if (!userHasAccessToHotel) {
      throw new ZSAError("NOT_AUTHORIZED", "You are not authorized.");
    }

    return {
      ...ctx,
      hotel: userHasAccessToHotel,
    };
  })
  .createServerAction();

export const organizationProcedure = createServerActionProcedure(
  authedProcedure,
)
  .input(
    z.object({
      organizationId: z.string(),
    }),
  )
  .handler(async ({ ctx, input }) => {
    const organization = await prisma.organization.findFirst({
      where: {
        id: input.organizationId,
      },
      include: {
        memberships: { where: { userId: ctx.user.id } },
      },
    });

    if (!organization) {
      throw new ZSAError("NOT_FOUND", "Organization not found.");
    }

    const role = organization.memberships[0]
      ? organization.memberships[0].role
      : null;

    if (!role) {
      throw new ZSAError("NOT_AUTHORIZED", "You are not authorized.");
    }

    // if (organization.status !== "ACCEPTED") {
    //   throw new ZSAError("FORBIDDEN", "Organization awaiting approval.");
    // }

    return {
      ...ctx,
      organization,
      role,
    };
  })
  .createServerAction();

export const organizationAdminProcedure = createServerActionProcedure(
  authedProcedure,
)
  .input(
    z.object({
      organizationId: z.string().min(1),
    }),
  )
  .handler(async ({ ctx, input }) => {
    const userHasAccessToOrganization = await prisma.organization.findFirst({
      where: {
        id: input.organizationId,
        memberships: {
          some: {
            userId: ctx.user?.id,
            role: MembershipRole.ADMIN,
          },
        },
      },
    });

    if (!userHasAccessToOrganization) {
      throw new ZSAError("NOT_AUTHORIZED", "You are not authorized.");
    }

    return {
      ...ctx,
      organization: userHasAccessToOrganization,
    };
  })
  .createServerAction();

/**
 * Worker procedure, extends authed procedure.
 */
export const workerProcedure = createServerActionProcedure(authedProcedure)
  .handler(async ({ ctx }) => {
    const worker = await prisma.nooonWorker.findFirst({
      where: {
        userId: ctx.user.id,
        user: {
          userType: "NOOON_WORKER",
        },
      },
      include: {
        user: true,
      },
    });

    if (!worker) {
      throw new ZSAError("NOT_AUTHORIZED");
    }

    return {
      ...ctx,
      worker,
    };
  })
  .createServerAction();

/**
 * Influencer procedure, extends autherProcedure
 */
export const influencerProcedure = createServerActionProcedure(authedProcedure)
  .handler(async ({ ctx }) => {
    const influencer = await prisma.influencer.findFirst({
      where: {
        userId: ctx.user.id,
        user: {
          userType: "INFLUENCER",
        },
      },
      include: {
        user: true,
      },
    });

    if (!influencer) {
      throw new ZSAError("NOT_FOUND", "Influencer profile not found.");
    }

    return {
      ...ctx,
      influencer,
    };
  })
  .createServerAction();
