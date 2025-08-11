"use server";

import { prisma, UserType } from "@/utils/db/db";
import {
  organizationProcedure,
  organizationAdminProcedure,
} from "@/utils/procedures";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteOrganizationMembershipSchema } from "@/schemas/organizationSchema";
import {
  addOrganizationMembershipSchema,
  organizationMemberQuerySchema,
  updateOrganizationMembershipSchema,
} from "@/schemas/organizationMembershipSchema";
import { createClient } from "@/utils/supabase/adminAuth";
import {
  newUserInvitationEmail,
  existingUserInvitationEmail,
} from "@/utils/emails";

/**
 * Deletes organization member, requires organization membership
 */
export const deleteOrganizationMemberAction = organizationAdminProcedure
  .input(deleteOrganizationMembershipSchema)
  .handler(async ({ input, ctx }) => {
    await prisma.organizationMembership.delete({
      where: {
        userId_organizationId: {
          organizationId: input.organizationId,
          userId: input.userId,
        },
      },
    });

    revalidatePath(`/dashboard/organization/${ctx.organization.id}/members`);
    redirect(`/dashboard/organization/${ctx.organization.id}/members`);
  });

export const updateOrganizationMemberAction = organizationAdminProcedure
  .input(updateOrganizationMembershipSchema)
  .handler(async ({ input, ctx }) => {
    await prisma.organizationMembership.update({
      where: {
        userId_organizationId: {
          userId: input.userId,
          organizationId: input.organizationId,
        },
      },
      data: {
        role: input.role,
      },
    });

    revalidatePath(`/dashboard/organization/${ctx.organization.id}/members`);
    redirect(`/dashboard/organization/${ctx.organization.id}/members`);
  });

export const addOrganizationMemberAction = organizationAdminProcedure
  .input(addOrganizationMembershipSchema)
  .handler(async ({ input, ctx }) => {
    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        email: input.email,
        userType: UserType.ORGANIZATION_USER,
      },
    });

    // Found user with given email
    if (!!existingUser) {
      // Check if user already has access to organization
      const existingMembership = await prisma.organizationMembership.findFirst({
        where: {
          organizationId: input.organizationId,
          userId: existingUser.id,
        },
      });

      // Has already access to organization --> throw error
      if (!!existingMembership) {
        throw new Error("User already has access");
      }

      // Add user to the orgnanization
      await prisma.organizationMembership.create({
        data: {
          role: input.role,
          organizationId: input.organizationId,
          userId: existingUser.id,
        },
      });

      existingUserInvitationEmail(existingUser.email, ctx.organization.name);

      revalidatePath(`/dashboard/organization/${ctx.organization.id}/members`);
      redirect(`/dashboard/organization/${ctx.organization.id}/members`);
    }

    const supabase = createClient();

    const password = Math.random().toString(36).slice(2, 18);

    // User does not exist --> create new user
    const { data, error } = await supabase.auth.admin.createUser({
      email: input.email,
      password,
      email_confirm: true,
      user_metadata: {
        userType: UserType.ORGANIZATION_USER,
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
      throw new Error("Failed to send invitation");
    }

    const loginLink = `/sign-in`;

    newUserInvitationEmail(data.user.email, ctx.organization.name, loginLink, password);

    // Add user to the databases
    await prisma.user.create({
      data: {
        email: data.user.email,
        userType: UserType.ORGANIZATION_USER,
        name: data.user.email!,
        id: data.user.id,
      },
    });

    await prisma.organizationUser.create({
      data: {
        userId: data.user.id,
        onboardingCompleted: true,
        onboardingStage: "COMPLETED"
      },
    });

    // Add membership to the new user
    await prisma.organizationMembership.create({
      data: {
        role: input.role,
        organizationId: input.organizationId,
        userId: data.user?.id,
      },
    });

    revalidatePath(`/dashboard/organization/${ctx.organization.id}/members`);
    redirect(`/dashboard/organization/${ctx.organization.id}/members`);
  });
