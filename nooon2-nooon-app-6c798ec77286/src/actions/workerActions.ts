"use server";

import { addWorkerSchema, deleteWorkerSchema } from "@/schemas/workerSchema";
import { AccessStatus, prisma, UserType } from "@/utils/db/db";
import {
  existingWorkerInvitationEmail,
  newWorkerInvitationEmail,
} from "@/utils/emails";
import { workerProcedure } from "@/utils/procedures";
import { createClient } from "@/utils/supabase/adminAuth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { inferServerActionReturnData } from "zsa";

export const countCampaigns = workerProcedure.handler(async () => {
  return await prisma.campaign.count();
});

export const countInfluencers = workerProcedure.handler(async () => {
  return await prisma.influencer.count();
});

export const countOrganizations = workerProcedure.handler(async () => {
  return await prisma.organization.count();
});

export const countHotels = workerProcedure.handler(async () => {
  return await prisma.hotel.count();
});

export const listWorkers = workerProcedure.handler(async () => {
  return await prisma.nooonWorker.findMany({
    include: {
      user: true,
    },
  });
});

export type ListWorkersType = inferServerActionReturnData<typeof listWorkers>;

export const getCurrentWorker = workerProcedure.handler(async ({ ctx }) => {
  return ctx.worker;
});

export const addWorkerAction = workerProcedure
  .input(addWorkerSchema)
  .handler(async ({ input, ctx }) => {
    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        email: input.email,
        userType: UserType.NOOON_WORKER,
      },
    });

    // Found user with given email
    if (!!existingUser) {
      // Check if worker already has access to platform
      const existingWorker = await prisma.nooonWorker.findFirst({
        where: {
          userId: existingUser.id,
        },
      });

      // Has already access to platform --> throw error
      if (!!existingWorker) {
        throw new Error("Worker already has access");
      }

      // Add worker to the platform
      await prisma.nooonWorker.create({
        data: {
          userId: existingUser.id,
        },
      });

      existingWorkerInvitationEmail(existingUser.email);

      revalidatePath("/dashboard/worker/workers");
      redirect("/dashboard/worker/workers");
    }

    const supabase = createClient();

    const password = Math.random().toString(36).slice(-8);

    // User does not exist --> create new user
    const { data, error } = await supabase.auth.admin.createUser({
      email: input.email,
      password,
      email_confirm: true,
      user_metadata: {
        userType: UserType.NOOON_WORKER,
      },
    });

    if (error || !data.user?.id || !data.user?.email) {
      throw new Error("Failed to create user");
    }

    const { data: loginLinkData, error: loginLinkError } =
      await supabase.auth.admin.generateLink({
        type: "magiclink",
        email: data.user.email,
      });

    if (loginLinkError || !loginLinkData.properties.hashed_token) {
      return new Error("Failed to send invitation");
    }

    const loginLink = `/api/auth/confirm?token_hash=${loginLinkData.properties.hashed_token}&type=magiclink&complete-signup=true`;

    newWorkerInvitationEmail(data.user.email, loginLink);

    // Add user to the databases
    await prisma.user.create({
      data: {
        email: data.user.email,
        userType: UserType.NOOON_WORKER,
        name: data.user.email!,
        id: data.user.id,
      },
    });

    await prisma.nooonWorker.create({
      data: {
        userId: data.user.id,
      },
    });

    revalidatePath("/dashboard/worker/workers");
    redirect("/dashboard/worker/workers");
  });

export const deleteWorkerAction = workerProcedure
  .input(deleteWorkerSchema)
  .handler(async ({ input }) => {
    await prisma.nooonWorker.delete({
      where: {
        userId: input.userId,
      },
    });

    const supabase = createClient();

    await supabase.auth.admin.deleteUser(input.userId);

    revalidatePath("/dashboard/worker/workers");
    redirect("/dashboard/worker/workers");
  });

export const getInfluencerByIdAction = workerProcedure
  .input(
    z.object({
      influencerId: z.string().min(1),
    }),
  )
  .handler(async ({ input }) => {
    return await prisma.influencer.findFirst({
      where: {
        id: input.influencerId,
      },
      include: {
        user: true,
      },
    });
  });

/**
 * Lists all influencers with filtering options, requires worker membership
 */
export const listInfluencersForWorkers = workerProcedure
  .input(
    z.object({
      query: z.string(),
      status: z.nativeEnum(AccessStatus).optional(),
      currentPage: z.number(),
    }),
  )
  .handler(async ({ input }) => {
    return await prisma.influencer.findMany({
      take: 10,
      skip: (input.currentPage - 1) * 10,
      where: {
        user: {
          name: {
            contains: input.query || "",
            mode: "insensitive",
          },
        },
        ...(input.status && {
          status: {
            equals: input.status,
          },
        }),
      },
      include: {
        user: true,
      },
    });
  });

export type ListInfluencersForWorkersType = inferServerActionReturnData<
  typeof listInfluencersForWorkers
>;

/**
 * Used with listInfluencersForWorkers, the function above ^^
 */
export const countInfluencersForWorkers = workerProcedure
  .input(
    z.object({
      query: z.string(),
      status: z.nativeEnum(AccessStatus).optional(),
    }),
  )
  .handler(async ({ input }) => {
    let totalPages = 1;

    const count = await prisma.influencer.count({
      where: {
        user: {
          name: {
            contains: input.query || "",
            mode: "insensitive",
          },
        },
        ...(input.status && {
          status: {
            equals: input.status,
          },
        }),
      },
    });

    if (count && count > 10) {
      totalPages = Math.ceil(count / 10);
    }

    return totalPages;
  });

/**
 * Lists all organizations with filtering options, requires worker membership
 */
export const listOrganizationsForWorkers = workerProcedure
  .input(
    z.object({
      query: z.string(),
      status: z.nativeEnum(AccessStatus).optional(),
      currentPage: z.number(),
    }),
  )
  .handler(async ({ input }) => {
    return await prisma.organization.findMany({
      take: 10,
      skip: (input.currentPage - 1) * 10,
      where: {
        name: {
          contains: input.query || "",
          mode: "insensitive",
        },
        ...(input.status && {
          status: {
            equals: input.status,
          },
        }),
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  });

export type ListOrganizationsForWorkersType = inferServerActionReturnData<
  typeof listOrganizationsForWorkers
>;

/**
 * Used with listOrganizationsForWorkers, the function above ^^
 */
export const countOrganizationsForWorkers = workerProcedure
  .input(
    z.object({
      query: z.string(),
      status: z.nativeEnum(AccessStatus).optional(),
    }),
  )
  .handler(async ({ input }) => {
    let totalPages = 1;

    const count = await prisma.organization.count({
      where: {
        name: {
          contains: input.query || "",
          mode: "insensitive",
        },
        ...(input.status && {
          status: {
            equals: input.status,
          },
        }),
      },
    });

    if (count && count > 10) {
      totalPages = Math.ceil(count / 10);
    }

    return totalPages;
  });

export const countHotelsForWorkers = workerProcedure.handler(async () => {
  return await prisma.hotel.count();
});

export const updateHotelLimits = workerProcedure
  .input(
    z.object({
      hotelId: z.string(),
      limits: z.object({
        customPlan: z.boolean(),
        campaignLimit: z.number(),
        roomLimit: z.number(),
        benefitLimit: z.number(),
      }),
    }),
  )
  .handler(async ({ input }) => {
    await prisma.hotel.update({
      where: { id: input.hotelId },
      data: {
        customPlan: input.limits.customPlan,
        customCampaignLimit: input.limits.customPlan
          ? input.limits.campaignLimit
          : null,
        customRoomLimit: input.limits.customPlan
          ? input.limits.roomLimit
          : null,
        customBenefitLimit: input.limits.customPlan
          ? input.limits.benefitLimit
          : null,
      },
    });
    return [null, null];
  });

export const getHotels = workerProcedure.handler(async () => {
  const hotels = await prisma.hotel.findMany({
    select: {
      id: true,
      name: true,
      customPlan: true,
      customCampaignLimit: true,
      customRoomLimit: true,
      customBenefitLimit: true,
      createdAt: true,
      Subscription: {
        select: {
          id: true,
          status: true,
          created: true,
          price: {
            select: {
              id: true,
              product: {
                select: {
                  name: true,
                  metadata: true,
                },
              },
            },
          },
        },
        orderBy: {
          created: "desc",
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
  return hotels;
});

export const listUsers = workerProcedure
  .input(
    z.object({
      query: z.string(),
      currentPage: z.number(),
    }),
  )
  .handler(async ({ input }) => {
    const [users, total] = await prisma.$transaction([
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        skip: (input.currentPage - 1) * 10,
        where: {
          OR: [
            { name: { contains: input.query, mode: "insensitive" } },
            { email: { contains: input.query, mode: "insensitive" } },
          ],
        },
      }),
      prisma.user.count({
        where: {
          OR: [
            { name: { contains: input.query, mode: "insensitive" } },
            { email: { contains: input.query, mode: "insensitive" } },
          ],
        },
      }),
    ]);

    const totalPages = Math.ceil(total / 10);

    return { users, totalPages };
  });

export const deleteUserAction = workerProcedure
  .input(
    z.object({
      userId: z.string(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    await prisma.$transaction(async (prisma) => {
      if (ctx.user.id === input.userId) {
        throw new Error("Cannot delete own account");
      }
      const user = await prisma.user.findFirst({
        where: {
          id: input.userId,
        },
      });

      switch (user?.userType) {
        case UserType.NOOON_WORKER:
          await prisma.nooonWorker.delete({
            where: {
              userId: input.userId,
            },
          });
          break;
        case UserType.INFLUENCER:
          await prisma.influencer.delete({
            where: {
              userId: input.userId,
            },
          });
          break;
        case UserType.ORGANIZATION_USER:
          await prisma.organizationUser.delete({
            where: {
              userId: input.userId,
            },
          });
          break;
      }

      await prisma.user.delete({
        where: {
          id: input.userId,
        },
      });
    });

    revalidatePath("/dashboard/worker/all-users");
  });
