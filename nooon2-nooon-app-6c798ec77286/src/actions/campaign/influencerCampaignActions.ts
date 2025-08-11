"use server";

import { influencerContentSchema } from "@/schemas/influencerContentSchema";
import { DealStatus, prisma } from "@/utils/db/db";
import {
  getAnalyticsByMediaId,
  getMediaIdByPermalink,
} from "@/utils/instagram";
import { influencerProcedure } from "@/utils/procedures";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ZSAError, inferServerActionReturnData } from "zsa";

// Basically if deals are created for a influencer they can see campaigns. Campaigns/Deals almost the same thing but not quite. Deals are specific for each time range the influencer wants to stay.
export const countAvailableCampaignsForInfluencer = influencerProcedure
  .input(
    z.object({
      query: z.string(),
      status: z.nativeEnum(DealStatus).optional(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    let totalPages = 1;

    const count = await prisma.campaign.count({
      where: {
        name: {
          contains: input.query,
          mode: "insensitive",
        },
        deals: {
          some: {
            influencerId: ctx.influencer.id,
            ...(input.status && {
              status: input.status,
            }),
          },
        },
      },
    });

    if (count && count > 10) {
      totalPages = Math.ceil(count / 10);
    }

    return totalPages;
  });

// prioritize 'created' deals status for influencers, then the rest
// 'Available' === 'created' for deal status
export const listAvailableCampaignsForInfluencer = influencerProcedure
  .input(
    z.object({
      query: z.string(),
      status: z.nativeEnum(DealStatus).optional(), // NOTE: DealStatus, not CampaignStatus
      currentPage: z.number(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    // default action - if status query from url is present
    if (input.status) {
      return await prisma.campaign.findMany({
        take: 10,
        skip: (input.currentPage - 1) * 10,
        where: {
          name: {
            contains: input.query,
            mode: "insensitive",
          },
          deals: {
            some: {
              influencerId: ctx.influencer.id,
              ...(input.status && {
                status: input.status,
              }),
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        include: {
          hotel: {
            select: {
              name: true,
              address: true,
            },
          },
          deals: {
            where: {
              influencerId: ctx.influencer.id,
              status: input.status,
            },
          },
          room: true,
        },
      });
    }

    const pageSize = 10;
    const skip = (input.currentPage - 1) * pageSize;

    // First - get CREATED campaigns
    const createdCampaigns = await prisma.campaign.findMany({
      take: pageSize,
      skip,
      where: {
        name: {
          contains: input.query,
          mode: "insensitive",
        },
        deals: {
          some: {
            influencerId: ctx.influencer.id,
            status: "CREATED",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        hotel: {
          select: {
            name: true,
            address: true,
          },
        },
        deals: {
          where: {
            influencerId: ctx.influencer.id,
            status: "CREATED",
          },
        },
        room: true,
      },
    });

    const remainingCount = pageSize - createdCampaigns.length;

    if (remainingCount === 0) return createdCampaigns;

    // Second - fill the rest from campaigns that DO NOT have CREATED deals
    const remainingCampaigns = await prisma.campaign.findMany({
      take: remainingCount,
      skip: Math.max(skip - createdCampaigns.length, 0),
      where: {
        name: {
          contains: input.query,
          mode: "insensitive",
        },
        deals: {
          some: {
            influencerId: ctx.influencer.id,
            status: {
              not: "CREATED",
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        hotel: {
          select: {
            name: true,
            address: true,
          },
        },
        deals: {
          where: {
            influencerId: ctx.influencer.id,
            status: {
              not: "CREATED",
            },
          },
        },
        room: true,
      },
    });

    return [...createdCampaigns, ...remainingCampaigns];
  });

/**
 * Returns the number of campaigns where deal status is 'CREATED'
 */
export const getCreatedDealCampaignCount = influencerProcedure.handler(
  // ctx refers to influencer obj
  async ({ ctx }) => {
    return await prisma.campaign.count({
      where: {
        deals: {
          some: {
            influencerId: ctx.influencer.id,
            status: DealStatus.CREATED,
          },
        },
      },
    });
  },
);

export type ListAvailableCampaignsForInfluencerType =
  inferServerActionReturnData<typeof listAvailableCampaignsForInfluencer>;

/**
 * Return campaign by id, include only deals that are for the current influencer
 */
export const getInfluencerCampaignById = influencerProcedure
  .input(
    z.object({
      campaignId: z.string().min(1),
    }),
  )
  .handler(async ({ input, ctx }) => {
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: input.campaignId,
        deals: {
          some: {
            influencerId: ctx.influencer.id,
          },
        },
      },
      include: {
        benefits: {
          include: {
            benefit: true,
          },
        },
        room: true,
        hotel: true,
        deals: {
          where: {
            influencerId: ctx.influencer.id,
          },
          include: {
            instaContents: true,
          },
        },
        selectedDeal: {
          where: {
            influencerId: ctx.influencer.id,
          },
        },
      },
    });

    if (campaign?.deals[0].status === "REJECTED") {
      throw "REJECTED"; // https://zsa.vercel.app/docs/error-handling
    }

    return {
      ...campaign,
      influencer: ctx.influencer, // Include influencer data
    };
  });

/**
 * Influencer applies to a deal
 */
export const applyForDeal = influencerProcedure
  .input(
    z.object({
      dealId: z.string(),
      campaignId: z.string(),
      fromDate: z.date(),
      toDate: z.date(),
    }),
  )
  .handler(async ({ input }) => {
    await prisma.$transaction(async (prisma) => {
      const appliedDeal = await prisma.deal.update({
        where: {
          id: input.dealId,
          campaignId: input.campaignId,
        },
        data: {
          status: "PROPOSED",
          selected_booking_window_from: input.fromDate,
          selected_booking_window_to: input.toDate,
        },
      });

      // Remove other deals for the influencer in the same campaign
      await prisma.deal.deleteMany({
        where: {
          campaignId: appliedDeal.campaignId,
          status: "CREATED",
          influencerId: appliedDeal.influencerId,
        },
      });
    });

    revalidatePath(`/dashboard/influencer/deals/${input.campaignId}`);
    redirect(`/dashboard/influencer/deals`);
  });

/**
 * Upload influencer stats (images) for a deal
 */
export const uploadInfluencerStats = influencerProcedure
  .input(
    z.object({
      dealId: z.string(),
      imageUrls: z.array(z.string()),
    }),
  )
  .handler(async ({ input, ctx }) => {
    await prisma.deal.update({
      where: {
        id: input.dealId,
        influencerId: ctx.influencer.id,
      },
      data: {
        imageUrls: input.imageUrls,
      },
    });
  });

export const updateContentUrls = influencerProcedure
  .input(
    z.object({
      dealId: z.string(),
      data: influencerContentSchema,
    }),
  )
  .handler(async ({ input, ctx }) => {
    const influencer = await prisma.influencer.findUnique({
      where: {
        id: ctx.influencer.id,
      },
    });
    if (!influencer?.instagramToken) throw new Error("Instagram not connected");

    let filteredData = []; // Declare outside try block

    try {
      console.log(
        `Processing ${input.data.contents.length} content items for deal ${input.dealId}`,
      );

      const mediaIdPromises = input.data.contents.map((content) => {
        // Add URL normalization for reels
        let normalizedUrl = content.url;
        if (content.type === "REEL" && normalizedUrl.includes("/p/")) {
          normalizedUrl = normalizedUrl.replace("/p/", "/reel/");
        }

        return getMediaIdByPermalink(influencer.instagramToken!, normalizedUrl);
      });

      const mediaIds = await Promise.all(mediaIdPromises);

      if (mediaIds.some((id) => !id)) {
        console.error("Failed to get media IDs for some content:", mediaIds);
        throw new Error("Failed to get media IDs for some content");
      }

      mediaIds.forEach((mediaId, index) => {
        if (mediaId) {
          input.data.contents[index].mediaId = mediaId.id;
        }
      });

      filteredData = input.data.contents.filter((content) => !!content.mediaId);

      // Fetch existing content
      const existingContents = await prisma.instaContent.findMany({
        where: {
          dealId: input.dealId,
        },
      });

      const existingMediaIds = new Set(existingContents.map((c) => c.mediaId!));
      const newMediaIds = new Set(filteredData.map((c) => c.mediaId!));

      // Determine which mediaIds to delete
      const mediaIdsToDelete = Array.from(existingMediaIds).filter(
        (id) => !newMediaIds.has(id),
      );

      await prisma.$transaction([
        prisma.instaContent.deleteMany({
          where: {
            dealId: input.dealId,
            mediaId: { in: mediaIdsToDelete },
          },
        }),
        prisma.deal.update({
          where: {
            id: input.dealId,
            influencerId: ctx.influencer.id,
          },
          data: {
            instaContents: {
              createMany: {
                data: filteredData,
                skipDuplicates: true,
              },
            },
          },
        }),
      ]);
    } catch (error) {
      console.error("Error in updateContentUrls:", error);
      throw error;
    }

    // Loading initial media insights
    const createdContents = await prisma.instaContent.findMany({
      where: {
        dealId: input.dealId,
      },
    });
    console.log("Created contents:", createdContents);

    const promises = createdContents.map(async (content) => {
      console.log(
        `Fetching insights for content: ${content.id}, mediaId: ${content.mediaId}, type: ${content.type}`,
      );
      const analytics = await getAnalyticsByMediaId(
        influencer.instagramToken!,
        content.mediaId as string,
        content.type,
      );

      if (analytics?.data) {
        const mapped = analytics.data.map((item: any) => {
          const value = item.values[0].value;
          delete item.values;
          delete item.period;

          return {
            ...item,
            value: value,
            instaContentId: content.id,
          };
        });
        console.log(`Insights mapped for content ${content.id}:`, mapped);
        return mapped;
      }
      console.warn(`No insights data for content ${content.id}`);
      return null;
    });

    const insightsData = await Promise.all(promises);
    const flattened = insightsData.flat().filter(Boolean);

    if (flattened.length) {
      await prisma.$transaction([
        // Current insights
        ...flattened.map((item) =>
          prisma.instaContentInsight.upsert({
            where: { id: item.id },
            create: item,
            update: { value: item.value },
          }),
        ),
        // Historical record
        ...flattened.map((item) =>
          prisma.instaContentInsightHistory.create({
            data: {
              ...item,
              date: new Date(),
            },
          }),
        ),
      ]);
    } else {
      console.warn("No insights data to save");
    }
  });
