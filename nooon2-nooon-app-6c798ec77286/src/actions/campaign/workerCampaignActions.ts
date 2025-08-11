"use server";

import { createDealsSchema } from "@/schemas/dealSchema";
import { prisma } from "@/utils/db/db";
import { workerProcedure } from "@/utils/procedures";
import { AgeGroups, CampaignStatus, FollowerCounts } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Client as PostmarkClient } from "postmark";
import { render } from "@react-email/components";
import { NewInfluencerDealCreatedEmail } from "../../../react-email/emails/new-influencer-deal-created-email";
import { inferServerActionReturnData } from "zsa";
import InfluencerDealReminderEmail from "../../../react-email/emails/influencer-deal-reminder-email";

const emailClient = new PostmarkClient(process.env.POSTMARK_API_KEY!);

/**
 * List all campaigns, excluding drafts, requires worker membership
 */
export const listCampaignsForWorkers = workerProcedure
  .input(
    z.object({
      query: z.string(),
      status: z.nativeEnum(CampaignStatus).optional(),
      currentPage: z.number(),
    }),
  )
  .handler(async ({ input }) => {
    const pageSize = 10;
    const skipOffset = (input.currentPage - 1) * pageSize; // num items to be skipped

    // default - status selected campaign
    if (input.status) {
      return await prisma.campaign.findMany({
        take: pageSize,
        skip: skipOffset,
        where: {
          name: {
            contains: input.query,
            mode: "insensitive",
          },
          AND: [
            { status: { not: "DRAFT" } },
            { status: { equals: input.status } },
          ],
        },
        orderBy: {
          createdAt: "desc",
        },
        include: {
          benefits: true,
          hotel: true,
          room: true,
          selectedDeal: {
            include: {
              influencer: {
                include: {
                  user: true,
                },
              },
            },
          },
        },
      });
    }

    // priority statuses: AWAITING_BOOKING and INTERNAL
    // get all counts of awaiting and internal:
    const awaitingCount = await prisma.campaign.count({
      where: {
        name: {
          contains: input.query,
          mode: "insensitive",
        },
        status: {
          in: ["AWAITING_BOOKING"],
        },
      },
    });
    const internalCount = await prisma.campaign.count({
      where: {
        name: {
          contains: input.query,
          mode: "insensitive",
        },
        status: {
          in: ["INTERNAL"],
        },
      },
    });

    // Order of priority: awaiting then internal, and then the left over campaigns:
    // case 1 - all awaiting
    if (skipOffset + pageSize <= awaitingCount) {
      // strictly awaiting:
      return await prisma.campaign.findMany({
        take: pageSize,
        skip: skipOffset,
        where: {
          name: {
            contains: input.query,
            mode: "insensitive",
          },
          status: "AWAITING_BOOKING",
        },
        orderBy: {
          createdAt: "desc",
        },
        include: {
          benefits: true,
          hotel: true,
          room: true,
          selectedDeal: {
            include: {
              influencer: {
                include: {
                  user: true,
                },
              },
            },
          },
        },
      });
    }

    // case 2 - some awaiting and some internal (or all internal) and some leftovers
    if (skipOffset < awaitingCount + internalCount) {
      // store campaigns:
      const campaignList: any[] = [];

      // getting the awaiting campaigns:
      const skipAwaiting = Math.min(skipOffset, awaitingCount);
      const takeAwaiting = Math.max(0, awaitingCount - skipOffset);

      if (takeAwaiting > 0) {
        const awaiting = await prisma.campaign.findMany({
          take: takeAwaiting,
          skip: skipAwaiting,
          where: {
            name: { contains: input.query, mode: "insensitive" },
            status: "AWAITING_BOOKING",
          },
          orderBy: { createdAt: "desc" },
          include: {
            benefits: true,
            hotel: true,
            room: true,
            selectedDeal: {
              include: { influencer: { include: { user: true } } },
            },
          },
        });
        campaignList.push(...awaiting);
      }

      // get remaining internals if space is available:
      const remaining = pageSize - campaignList.length;
      const skipInternal = Math.max(0, skipOffset - awaitingCount);

      if (remaining > 0) {
        const internal = await prisma.campaign.findMany({
          take: remaining,
          skip: skipInternal,
          where: {
            name: { contains: input.query, mode: "insensitive" },
            status: "INTERNAL",
          },
          orderBy: { createdAt: "desc" },
          include: {
            benefits: true,
            hotel: true,
            room: true,
            selectedDeal: {
              include: { influencer: { include: { user: true } } },
            },
          },
        });
        campaignList.push(...internal);
      }

      // if awaiting and internal results in full page size, return list:
      if (campaignList.length === pageSize) {
        return campaignList;
      }

      // if space left, fill it with the left overcampaigns:
      const rest = await prisma.campaign.findMany({
        take: pageSize - campaignList.length,
        skip: 0,
        where: {
          name: { contains: input.query, mode: "insensitive" },
          NOT: { status: { in: ["AWAITING_BOOKING", "INTERNAL"] } },
        },
        orderBy: { createdAt: "desc" },
        include: {
          benefits: true,
          hotel: true,
          room: true,
          selectedDeal: {
            include: { influencer: { include: { user: true } } },
          },
        },
      });

      return [...campaignList, ...rest];
    }

    // case 3 - all left overs:
    const skipNonPriority = skipOffset - (awaitingCount + internalCount);

    return await prisma.campaign.findMany({
      take: pageSize,
      skip: skipNonPriority,
      where: {
        name: { contains: input.query, mode: "insensitive" },
        NOT: { status: { in: ["AWAITING_BOOKING", "INTERNAL"] } },
      },
      orderBy: { createdAt: "desc" },
      include: {
        benefits: true,
        hotel: true,
        room: true,
        selectedDeal: {
          include: { influencer: { include: { user: true } } },
        },
      },
    });
  });

/**
 * Returns the count of current 'internal' and 'awaiting_booking' status campaigns
 *
 */
export async function getInternalAndAwaitingCampaigns() {
  return await prisma.campaign.count({
    where: {
      OR: [{ status: "AWAITING_BOOKING" }, { status: "INTERNAL" }],
    },
  });
}

export type ListCampaignsForWorkersType = inferServerActionReturnData<
  typeof listCampaignsForWorkers
>;

/**
 * Used with listCampaignsForWorkers, the function above ^^
 */
export const countCampaignsForWorkers = workerProcedure
  .input(
    z.object({
      query: z.string(),
      status: z.nativeEnum(CampaignStatus).optional(),
    }),
  )
  .handler(async ({ input }) => {
    let totalPages = 1;

    const count = await prisma.campaign.count({
      where: {
        name: {
          contains: input.query,
          mode: "insensitive",
        },
        status: {
          not: "DRAFT",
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

export const getWorkerCampaignById = workerProcedure
  .input(
    z.object({
      campaignId: z.string().min(1),
    }),
  )
  .handler(async ({ input }) => {
    return await prisma.campaign.findFirst({
      where: {
        id: input.campaignId,
      },
      include: {
        benefits: {
          include: {
            benefit: true,
          },
        },
        room: true,
        hotel: true,
        selectedDeal: {
          include: {
            influencer: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });
  });

/**
 * Campaign target audience is used to filter matching influencers.
 */
const influencerQuerySchema = z.object({
  campaignId: z.string(),
  currentPage: z.number(),
  age_group: z.nativeEnum(AgeGroups).array(),
  follower_count: z.nativeEnum(FollowerCounts).array(),
  // TODO: cities, open_location, countries
});

/**
 * Main Function for Filtering Influencer based on Campaign Target Audience Criteria.
 */
export const listMatchingInfluencers = workerProcedure
  .input(influencerQuerySchema)
  .handler(async ({ input }) => {
    return await prisma.influencer.findMany({
      where: {
        age_groups: {
          hasSome: input.age_group,
        },
        follower_count: {
          in: input.follower_count,
        },
        status: "ACCEPTED",
      },
      include: {
        user: true,
        deals: {
          where: {
            campaignId: input.campaignId,
          },
        },
      },
      skip: input.currentPage * 10,
    });
  });

/**
 * Get influencers who have deals but haven't applied for a campaign
 */
export const getInfluencersWithoutApplication = workerProcedure
  .input(z.object({
    campaignId: z.string(),
  }))
  .handler(async ({ input }) => {
    const { campaignId } = input;

    // Get all influencers who have deals for this campaign but status is not "PROPOSED"
    const influencersWithoutApplication = await prisma.influencer.findMany({
      where: {
        deals: {
          some: {
            campaignId: campaignId,
            status: {
              not: "PROPOSED"
            }
          }
        }
      },
      include: {
        user: true,
        deals: {
          where: {
            campaignId: campaignId,
          },
        },
      },
    });

    return influencersWithoutApplication;
  });

/**
 * Send nudge emails to influencers who haven't applied
 */
export const sendNudgeEmails = workerProcedure
  .input(z.object({
    campaignId: z.string(),
    hotelName: z.string(),
  }))
  .handler(async ({ input }) => {
    const { campaignId, hotelName } = input;

    // Get influencers who haven't applied
    const [influencersWithoutApplication, error] = await getInfluencersWithoutApplication({
      campaignId
    });

    // get count of influencers without applications
    const [count, countError] = await getInfluencersWithoutApplicationCount({
      campaignId
    });

    if (error || !influencersWithoutApplication || countError !== null || count === null) {
      throw new Error("Failed to fetch influencers without applications");
    }

    const emailPromises = influencersWithoutApplication.map(async (influencer) => {
      const emailHtml = await render(
        InfluencerDealReminderEmail({
          campaignId: campaignId,
          hotelName: hotelName,
          remainingInfluencersCount: count,
        }),
      );

      const options = {
        From: "no-reply@nooon.app",
        To: influencer.user.email,
        Subject: "Reminder: Deal Available - Don't Miss Out!",
        HtmlBody: emailHtml,
      };

      return emailClient.sendEmail(options);
    });

    // Send all emails
    await Promise.all(emailPromises);

    revalidatePath(`/dashboard/worker/campaigns/${campaignId}`);

    return {
      success: true,
      emailsSent: influencersWithoutApplication.length,
      influencerNames: influencersWithoutApplication.map(inf => inf.user.name)
    };
  });

/**
 * Get count of influencers who haven't applied
 */
export const getInfluencersWithoutApplicationCount = workerProcedure
  .input(z.object({
    campaignId: z.string(),
  }))
  .handler(async ({ input }) => {
    const { campaignId } = input;

    const count = await prisma.influencer.count({
      where: {
        deals: {
          some: {
            campaignId: campaignId,
            status: {
              not: "PROPOSED"
            }
          }
        }
      }
    });

    return count;
  });

export const createDealsForInfluecer = workerProcedure
  .input(createDealsSchema)
  .handler(async ({ input }) => {
    const { influencerEmail, deals, campaignId, hotelName } = input;

    const createdDeals = await prisma.deal.createMany({
      data: [...deals],
    });

    const emailHtml = await render(
      NewInfluencerDealCreatedEmail({
        campaignId: campaignId,
        hotelName: hotelName,
      }),
    );

    const options = {
      From: "no-reply@nooon.app",
      To: influencerEmail,
      Subject: "New Deal Available!",
      HtmlBody: emailHtml,
    };

    // Send e-mail with options
    await emailClient.sendEmail(options);

    revalidatePath(`/dashboard/worker/campaigns/${input.campaignId}`);
  });

/**
 * Change campaign Status
 * Eg: When Hotel has created an campaign the status is automatically "INTERNAL",
 * Now when Nooon Workers have noticed the campaign and they start to create deals for matching influencers
 * They will set campaign status to "MATCHING", OR "BOOKED"
 */
export const setCampaignStatus = workerProcedure
  .input(
    z.object({
      campaignStatus: z.nativeEnum(CampaignStatus),
      campaignId: z.string(),
      dealId: z.string().optional(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    await prisma.campaign.update({
      where: {
        id: input.campaignId,
      },
      data: {
        status: input.campaignStatus,
      },
    });

    if (input.campaignStatus === CampaignStatus.COMPLETED) {
      await prisma.deal.update({
        where: {
          id: input.dealId,
          campaignId: input.campaignId,
        },
        data: {
          status: input.campaignStatus,
        },
      });
    }

    revalidatePath(`/dashboard/worker/campaigns/${input.campaignId}`);
  });
