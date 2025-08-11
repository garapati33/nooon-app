"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/utils/db/db";
import { authedProcedure, influencerProcedure } from "@/utils/procedures";
import { editInfluencerFormSchema } from "@/schemas/influencerSchema";
import { Client as PostmarkClient } from "postmark";
import { z } from "zod";
import InfluencerAcceptedEmail from "../../react-email/emails/influencer-accepted-email";
import { render } from "@react-email/components";

const emailClient = new PostmarkClient(process.env.POSTMARK_API_KEY!);

export const countDeals = influencerProcedure.handler(async ({ ctx }) => {
  return await prisma.campaign.count({
    where: {
      deals: {
        some: {
          influencerId: ctx.influencer.id,
        },
      },
    },
  });
});

/**
 * Edit existing influencer
 * Send email to influencer if their status is changed to 'ACCEPTED'
 *
 */
export const editInfluencerAction = authedProcedure
  .createServerAction()
  .input(editInfluencerFormSchema)
  .handler(async ({ input, ctx }) => {
    const { userId, name, email, ...rest } = input;

    // Get influencer's current status and email
    const influencer = await prisma.influencer.findFirst({
      where: {
        userId: input.userId,
      },
      select: {
        status: true,
        user: {
          select: {
            email: true,
          },
        },
      },
    });

    await prisma.influencer.update({
      where: {
        userId: input.userId,
      },
      data: {
        ...rest,
        user: {
          update: {
            name,
          },
        },
      },
    });

    // Send email if influencer status is changed to accepted
    if (input.status === "ACCEPTED" && influencer?.status != null) {
      // Use Email Template and convert it to HTML
      const emailHtml = await render(InfluencerAcceptedEmail());

      const options = {
        From: "no-reply@nooon.app",
        To: influencer?.user.email,
        Subject: "Account accepted!",
        HtmlBody: emailHtml,
      };
      // Send e-mail with options
      await emailClient.sendEmail(options);
    }

    const currentUserType = await prisma.user.findFirst({
      where: {
        id: ctx.user.id,
      },
      select: {
        userType: true,
      },
    });

    if (currentUserType?.userType === "INFLUENCER") {
      revalidatePath("/dashboard/influencer");
      redirect("/dashboard/influencer");
    }

    revalidatePath("/dashboard/worker/influencers");
  });

/**
 * Delete influencer
 *
 * TODO: Can influencers delete themselves? Or just Nooon workers?
 */
export const deleteInfluencerAction = authedProcedure
  .createServerAction()
  .input(
    z.object({
      id: z.string().min(1),
    }),
  )
  .handler(async ({ input }) => {
    await prisma.user.delete({
      where: { id: input.id },
    });

    revalidatePath("/dashboard/worker/influencers");
    redirect("/dashboard/worker/influencers");
  });

export const getCurrentInfluencer = influencerProcedure.handler(({ ctx }) => {
  return ctx.influencer;
});
