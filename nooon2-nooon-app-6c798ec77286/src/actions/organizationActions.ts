"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  editOrganizationStatusSchema,
  newOrganizationSchema,
} from "@/schemas/organizationSchema";
import { prisma } from "@/utils/db/db";
import {
  authedProcedure,
  organizationProcedure,
  workerProcedure,
} from "@/utils/procedures";
import { z } from "zod";
import { inferServerActionReturnData } from "zsa";
import { render } from "@react-email/components";
import { OrganizationAcceptedEmail } from "../../react-email/emails/organization-accepted-email";
import { Client as PostmarkClient } from "postmark";
import { ZSAError } from "zsa";
import { updateOnboardingStage } from "./onboardingActions";

const emailClient = new PostmarkClient(process.env.POSTMARK_API_KEY!);
/**
 * Creates new organization, assigns creator to role ADMIN, requires basic authorization
 */
export const newOrganizationAction = authedProcedure
  .createServerAction()
  .input(
    newOrganizationSchema.extend({
      isOnboarding: z.boolean().optional(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    const { isOnboarding, ...organizationData } = input;

    const usersOrganizations = await prisma.organizationMembership.findFirst({
      where: {
        userId: ctx.user.id,
      },
    });

    if (usersOrganizations) {
      throw new ZSAError("ERROR", "Only one organization can be created.");
    }

    const createdOrganization = await prisma.organization.create({
      data: {
        ...organizationData,
        status: "ACCEPTED",
      },
    });

    // Create automatic ADMIN membership
    await prisma.organizationMembership.create({
      data: {
        organizationId: createdOrganization.id,
        userId: ctx.user.id,
        role: "ADMIN",
      },
    });

    revalidatePath("/dashboard/organizations");

    // Redirect based on whether this is part of onboarding
    if (isOnboarding && createdOrganization !== null) {
      await updateOnboardingStage({
        stage: "ORGANIZATION_CREATED",
      });
      redirect("/onboarding");
    } else {
      redirect("/dashboard/organizations");
    }
  });

/**
 * Lists all organizations, requires basic authorization
 */
export const listOrganizations = authedProcedure
  .createServerAction()
  .handler(async ({ ctx }) => {
    const organizations = await prisma.organizationMembership.findMany({
      where: {
        userId: ctx.user?.id,
      },
      include: {
        organization: true,
      },
    });

    return organizations.map((org) => ({
      ...org.organization,
    }));
  });

export type ListOrganizationsType = inferServerActionReturnData<
  typeof listOrganizations
>;

/**
 * For: Organization Users
 * Lists all hotels and their associated organizations where the current user has access
 */
export const listOrganizationsWithHotels = authedProcedure
  .createServerAction()
  .input(
    z.object({
      currentPage: z.number(),
      query: z.string(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    return await prisma.organization.findMany({
      where: {
        memberships: {
          some: {
            userId: ctx.user?.id,
          },
        },
      },
      include: {
        hotels: {
          // TODO, LOW PRIO: Currently not implemented
          // take: 10,
          // skip: (input.currentPage - 1) * 10,
          where: {
            name: {
              contains: input.query,
              mode: "insensitive",
            },
            memberships: {
              some: {
                userId: ctx.user?.id,
              },
            },
          },
          include: {
            _count: {
              select: {
                campaigns: true,
                rooms: true,
                memberships: true,
              },
            },
          },
        },
      },
    });
  });

export type ListOrganizationsWithHotelsType = inferServerActionReturnData<
  typeof listOrganizationsWithHotels
>;
/**
 * For Nooon Workers
 * Allows for organization status change, e.g; "PENDING", "ACCEPTED", "REJECTED"
 */
export const editOrganizationStatusAction = workerProcedure
  .input(editOrganizationStatusSchema)
  .handler(async ({ input }) => {
    const existingOrganization = await prisma.organization.findFirst({
      where: {
        id: input.id,
      },
    });

    // Check if organization status is already accepted
    if (
      input.status === "ACCEPTED" &&
      existingOrganization?.status === "ACCEPTED"
    ) {
      throw new ZSAError("ERROR", "Organization already accepted.");
    }

    // Update organization status
    const updatedOrganization = await prisma.organization.update({
      where: {
        id: input.id,
      },
      data: {
        status: input.status,
      },
      include: {
        memberships: {
          select: {
            user: {
              select: {
                user: {
                  select: {
                    email: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    // Send confirmation e-mail to recipient that their organization has been accepted.
    if (
      updatedOrganization.status === "ACCEPTED" &&
      input.status === "ACCEPTED"
    ) {
      // Use Email Template and convert it to HTML
      const emailHtml = await render(
        OrganizationAcceptedEmail({
          organizationName: updatedOrganization.name,
        }),
      );

      const options = {
        From: "no-reply@nooon.app",
        To: updatedOrganization.memberships[0].user.user.email,
        Subject: "Organization Accepted!",
        HtmlBody: emailHtml,
      };
      // Send e-mail with options
      await emailClient.sendEmail(options);
    }

    revalidatePath("/dashboard/worker/organizations");
  });

export const getOrganization = organizationProcedure.handler(
  async ({ ctx }) => {
    return ctx.organization;
  },
);

export const countHotels = organizationProcedure.handler(async ({ ctx }) => {
  return prisma.hotel.count({
    where: {
      organizationId: ctx.organization.id,
    },
  });
});

export const countMembers = organizationProcedure.handler(async ({ ctx }) => {
  return prisma.organizationMembership.count({
    where: {
      organizationId: ctx.organization.id,
    },
  });
});

export const getOrganizationMemberRole = organizationProcedure.handler(
  async ({ ctx }) => {
    return ctx.role;
  },
);

export async function getOrganizationUserId(organizationId: string) {
  try {
    // Get the current user's session
    // Find the first organization user with ADMIN role
    const organizationUser = await prisma.organizationUser.findFirst({
      where: {
        organizationMemberships: {
          some: {
            organizationId: organizationId,
            role: "ADMIN",
          },
        },
      },
      select: {
        userId: true,
      },
    });

    return organizationUser?.userId ?? null;
  } catch (error) {
    console.error("Failed to fetch organization user:", error);
    return [null, error] as const;
  }
}
