"use server";

import { hotelCampaignSchema } from "@/schemas/hotelCampaignSchema";
import { CampaignStatus, prisma } from "@/utils/db/db";
import { hotelProcedure } from "@/utils/procedures";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { inferServerActionReturnData } from "zsa";
import { Client as PostmarkClient } from "postmark";
import { sendEmail } from "@/utils/emails";
import { render } from "@react-email/components";
import NewChatMessageEmail from "../../../react-email/emails/new-chat-message-email";
import { Prisma } from "@prisma/client";
import { updateOnboardingStage } from "../onboardingActions";
import { getUserSubscription } from "@/utils/stripe/subscription";
import { canCreateNewCampaign } from "@/utils/stripe/subscription-limits";
import { endOfMonth, format, startOfMonth } from "date-fns";
import NewInfluencerDealCreatedEmail from "../../../react-email/emails/new-influencer-deal-created-email";
import InfluencerCampaignAcceptedEmail from "../../../react-email/emails/influencer-campaign-accepted-email";

const emailClient = new PostmarkClient(process.env.POSTMARK_API_KEY!);

/**
 * List all hotel campaigns, requires hotel membership
 */
export const listHotelCampaigns = hotelProcedure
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

    // default fetching campaign if input.status is null
    if (input.status) {
      return await prisma.campaign.findMany({
        take: pageSize,
        skip: skipOffset,
        where: {
          hotelId: input.hotelId,
          name: {
            contains: input.query,
            mode: "insensitive",
          },
          status: input.status,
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

    // by default it sorts by 'Date created'

    // split the campaign fetching into '2 list' via offset calc
    // prioritize "MATCHING" campaign status first
    // split/offset based on the num of 'MATCHING' campaigns:

    // get count on num of 'matching'
    const matchingCount = await prisma.campaign.count({
      where: {
        hotelId: input.hotelId,
        name: {
          contains: input.query,
          mode: "insensitive",
        },
        status: "MATCHING",
      },
    });

    // 3 cases to account for:
    // offset (item to skip) + currentPgSize compared to totalNum of matching

    // 1) current page filled entirely of 'MATCHING' campaign:
    if (skipOffset + pageSize <= matchingCount) {
      const matchingCampaigns = await prisma.campaign.findMany({
        take: pageSize,
        skip: skipOffset,
        where: {
          hotelId: input.hotelId,
          name: {
            contains: input.query,
            mode: "insensitive",
          },
          status: "MATCHING",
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

      return matchingCampaigns;
    }

    // 2) some 'MATCHING' mixed with non-matching campaigns:
    else if (skipOffset < matchingCount) {
      const numMatchingLeft = matchingCount - skipOffset;

      const matchingCampaigns = await prisma.campaign.findMany({
        take: numMatchingLeft,
        skip: skipOffset,
        where: {
          hotelId: input.hotelId,
          name: {
            contains: input.query,
            mode: "insensitive",
          },
          status: "MATCHING",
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

      // gather the remaining campaigns (pageSize - numMatchingLeft = left over campaigns that are non-matching status)
      const remainingCampaigns = await prisma.campaign.findMany({
        take: pageSize - numMatchingLeft,
        skip: 0,
        where: {
          hotelId: input.hotelId,
          name: {
            contains: input.query,
            mode: "insensitive",
          },
          NOT: {
            status: "MATCHING",
          },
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

      return [...matchingCampaigns, ...remainingCampaigns];
    }

    // 3) Entirely "non-MATCHING" related
    else {
      const skipNonMatching = skipOffset - matchingCount;

      const nonMatchingCampaigns = await prisma.campaign.findMany({
        take: pageSize,
        skip: skipNonMatching,
        where: {
          hotelId: input.hotelId,
          name: {
            contains: input.query,
            mode: "insensitive",
          },
          NOT: {
            status: "MATCHING",
          },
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

      return nonMatchingCampaigns;
    }
  });

/**
 * Action used to get the number of campaigns who has 'MATCHING' status via hotelId
 *
 */
export async function getMatchingCampaignCount(hotelId: string) {
  return await prisma.campaign.count({
    where: {
      hotelId,
      status: "MATCHING",
    },
  });
}

export type ListHotelCampaignsType = inferServerActionReturnData<
  typeof listHotelCampaigns
>;

/**
 * Used with listHotelCampaigns, the function above ^^
 */
export const countCampaigns = hotelProcedure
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
        hotelId: input.hotelId,
        name: {
          contains: input.query,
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

/**
 * Creation and editing happend through the same function
 * We can save as "DRAFT" or publish as "INTERNAL"
 * If we are editing we actually delete previous campaign -> Create a new one
 * For campaigns with deals, certain fields can be edited while others are restricted
 */

export const createNewCampaign = hotelProcedure
  .input(hotelCampaignSchema)
  .handler(async ({ input, ctx }) => {
    const foundHotel = await prisma.hotel.findFirst({
      where: { id: ctx.hotel.id },
    });

    // If editing, check if campaign has any deals
    let existingCampaign: any = null;
    let hasDeal = false;
    let influencerEmails: string[] = [];

    if (input.campaignId) {
      existingCampaign = await prisma.campaign.findUnique({
        where: { id: input.campaignId },
        include: {
          deals: {
            include: {
              influencer: {
                include: {
                  user: true,
                },
              },
            },
          },
          benefits: true,
        },
      });

      hasDeal = existingCampaign?.deals && existingCampaign.deals.length > 0;

      // If campaign has deals, collect influencer emails for notification
      if (hasDeal) {
        influencerEmails = existingCampaign.deals
          .filter(
            (deal: any) =>
              deal.status === "ACCEPTED" ||
              deal.status === "PROPOSED" ||
              deal.status === "CREATED",
          )
          .map((deal: any) => deal.influencer.user.email);

        // For campaigns with deals, we can't change date ranges
        // Preserve the original date ranges
        if (existingCampaign) {
          input.dateRanges =
            (existingCampaign.dateRanges as any) || input.dateRanges;
          input.booking_window_from = existingCampaign.booking_window_from;
          input.booking_window_to = existingCampaign.booking_window_to;
        }
      }
    }

    // Count campaigns created this month
    const campaignsThisMonth = await prisma.campaign.count({
      where: {
        hotelId: ctx.hotel.id,
        createdAt: {
          gte: startOfMonth(new Date()),
          lt: endOfMonth(new Date()),
        },
        status: {
          notIn: ["DRAFT"],
        },
      },
    });

    if (foundHotel?.customPlan) {
      // Apply custom limits
      if (
        foundHotel?.customCampaignLimit &&
        campaignsThisMonth >= foundHotel?.customCampaignLimit
      ) {
        throw new Error("Custom campaign limit reached for this month.");
      }
    } else {
      const subscription = await getUserSubscription(ctx.hotel.id);

      if (!canCreateNewCampaign(subscription, ctx.hotel, campaignsThisMonth)) {
        throw new Error(
          "Campaign limit reached for this month. Your new subscription limits will take effect at the start of your next billing period.",
        );
      }
    }

    const { benefits, campaignId, dateRanges, isOnboarding, ...rest } = input;
    const formattedDateRanges = dateRanges.map((range) => ({
      from: new Date(range.from).toISOString(),
      to: new Date(range.to).toISOString(),
    }));

    const hotel = await prisma.hotel.findFirst({
      where: {
        id: input.hotelId,
      },
      include: {
        memberships: { where: { userId: ctx.user.id } },
        organization: true,
      },
    });

    // Prepare a summary of changes if this is an edit with deals
    let changesSummary = "";
    if (hasDeal && existingCampaign) {
      const changes = [];

      if (existingCampaign.max_nights !== input.max_nights) {
        changes.push(
          `- Max nights changed from ${existingCampaign.max_nights} to ${input.max_nights}`,
        );
      }

      if (
        existingCampaign.instructions_influencer !==
        input.instructions_influencer
      ) {
        changes.push("- Instructions for influencers have been updated");
      }

      // Compare benefits more effectively
      const existingBenefitsMap = existingCampaign.benefits.reduce(
        (acc: Record<string, number>, benefit: any) => {
          acc[benefit.benefitId] = benefit.amount;
          return acc;
        },
        {} as Record<string, number>,
      );

      const inputBenefitsMap = benefits.reduce(
        (acc: Record<string, number>, benefit: any) => {
          if (benefit.amount > 0) {
            acc[benefit.id] = benefit.amount;
          }
          return acc;
        },
        {} as Record<string, number>,
      );

      // Check for benefits that were removed, added, or changed
      const allBenefitIds = Array.from(
        new Set([
          ...Object.keys(existingBenefitsMap),
          ...Object.keys(inputBenefitsMap),
        ]),
      );

      const benefitChanges: string[] = [];

      for (const benefitId of allBenefitIds) {
        const oldAmount = existingBenefitsMap[benefitId] || 0;
        const newAmount = inputBenefitsMap[benefitId] || 0;

        if (oldAmount === 0 && newAmount > 0) {
          const benefit = benefits.find((b) => b.id === benefitId);
          benefitChanges.push(
            `  - Added: ${benefit?.name || "Unknown benefit"} (${newAmount})`,
          );
        } else if (oldAmount > 0 && newAmount === 0) {
          const benefit = benefits.find((b) => b.id === benefitId);
          benefitChanges.push(
            `  - Removed: ${benefit?.name || "Unknown benefit"}`,
          );
        } else if (oldAmount !== newAmount) {
          const benefit = benefits.find((b) => b.id === benefitId);
          benefitChanges.push(
            `  - Changed: ${benefit?.name || "Unknown benefit"} from ${oldAmount} to ${newAmount}`,
          );
        }
      }

      if (benefitChanges.length > 0) {
        changes.push(
          `- Benefits have been updated:\n${benefitChanges.join("\n")}`,
        );
      }

      changesSummary = changes.join("\n\n");
    }

    await prisma.$transaction(async (prisma) => {
      if (campaignId) {
        // First, remove all benefits to prepare for the new set
        await prisma.benefitToCampaign.deleteMany({
          where: { campaignId },
        });

        if (hasDeal) {
          // If there are deals, update the campaign instead of deleting it
          await prisma.campaign.update({
            where: { id: campaignId },
            data: {
              ...rest,
              dateRanges:
                formattedDateRanges as unknown as Prisma.InputJsonValue,
              benefits: {
                create: benefits
                  .filter((b) => b.amount > 0)
                  .map((benefit) => ({
                    benefit: {
                      connect: {
                        id: benefit.id,
                      },
                    },
                    amount: benefit.amount,
                  })),
              },
            },
          });
        } else {
          // If no deals, we can safely delete and recreate
          await prisma.campaign.delete({
            where: { id: campaignId },
          });

          await prisma.campaign.create({
            data: {
              ...rest,
              dateRanges:
                formattedDateRanges as unknown as Prisma.InputJsonValue,
              benefits: {
                create: benefits
                  .filter((b) => b.amount > 0)
                  .map((benefit) => ({
                    benefit: {
                      connect: {
                        id: benefit.id,
                      },
                    },
                    amount: benefit.amount,
                  })),
              },
            },
          });
        }
      } else {
        // New campaign creation
        await prisma.campaign.create({
          data: {
            ...rest,
            dateRanges: formattedDateRanges as unknown as Prisma.InputJsonValue,
            benefits: {
              create: benefits
                .filter((b: any) => b.amount > 0)
                .map((benefit: any) => ({
                  benefit: {
                    connect: {
                      id: benefit.id,
                    },
                  },
                  amount: benefit.amount,
                })),
            },
          },
        });
      }
    });
    if (hasDeal && influencerEmails.length > 0 && changesSummary) {
      for (const email of influencerEmails) {
        const emailHtml = await render(
          NewInfluencerDealCreatedEmail({
            campaignId: campaignId || "",
            hotelName: input.name || "",
          }),
        );

        console.log(`Sending email to: ${email}`);
        if (email && email.includes("@")) {
          await emailClient.sendEmail({
            From: "no-reply@nooon.app",
            To: email,
            Subject: "Campaign details have been updated",
            HtmlBody: emailHtml,
          });
        } else {
          console.error(`Invalid email address: ${email}`);
        }
      }
    }

    if (isOnboarding) {
      await updateOnboardingStage({
        stage: "CAMPAIGN_CREATED",
      });
    }
    if (hotel?.organization.status !== "ACCEPTED" && isOnboarding) {
      redirect(`/onboarding`);
    } else {
      revalidatePath(`/dashboard/hotel/${input.hotelId}/campaigns`);
      redirect(`/dashboard/hotel/${input.hotelId}/campaigns`);
    }
  });

/**
 * Delete a campaign by id
 * Campaigns that are have "DRAFT" status can only be deleted
 */
export const deleteDraftCampaign = hotelProcedure
  .input(z.object({ campaignId: z.string() }))
  .handler(async ({ input }) => {
    const { campaignId } = input;
    await prisma.$transaction(async (prisma) => {
      await prisma.benefitToCampaign.deleteMany({
        where: {
          campaignId,
        },
      });

      const a = await prisma.campaign.delete({
        where: {
          id: campaignId,
        },
      });
    });

    revalidatePath(`/dashboard/hotel/${input.hotelId}/campaigns`);
    redirect(`/dashboard/hotel/${input.hotelId}/campaigns`);
  });

/**
 * Check if a campaign has any deals
 */
export const checkCampaignHasDeals = hotelProcedure
  .input(z.object({ campaignId: z.string() }))
  .handler(async ({ input }) => {
    // First count all deals regardless of status
    const totalCount = await prisma.deal.count({
      where: { campaignId: input.campaignId },
    });

    // Now let's get details about deals by status to debug
    const dealsByStatus = await prisma.deal.groupBy({
      by: ["status"],
      where: { campaignId: input.campaignId },
      _count: true,
    });

    // Log this for debugging purposes
    console.log(`Campaign ${input.campaignId} deals:`, {
      totalCount,
      dealsByStatus,
    });

    // For now, consider any deal (regardless of status) should trigger the restricted editing mode
    return totalCount > 0;
  });

/**
 * When editing a campaign
 */
export const getCampaignEditById = hotelProcedure
  .input(
    z.object({
      campaignId: z.string().min(1),
    }),
  )
  .handler(async ({ ctx, input }) => {
    return await prisma.campaign.findFirst({
      where: {
        id: input.campaignId,
      },
      include: {
        room: {
          select: {
            id: true,
            name: true,
          },
        },
        benefits: true,
      },
    });
  });

export type GetCampaignEditById = inferServerActionReturnData<
  typeof getCampaignEditById
>;

/**
 * When viewing a campaign, fetch by id. Extends hotelprocedure
 */
export const getHotelCampaignById = hotelProcedure
  .input(
    z.object({
      campaignId: z.string().min(1),
    }),
  )
  .handler(async ({ input, ctx }) => {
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
 * Accepts deal -> Sets deal status to "ACCEPTED"
 * Sets campaign status to "AWAITING_BOOKING"
 *
 * When accepted, info about the campaign and deal should be sent to the influencer.
 */
export const acceptDeal = hotelProcedure
  .input(
    z.object({
      campaignId: z.string(),
      dealId: z.string(),
    }),
  )
  .handler(async ({ input }) => {
    await prisma.$transaction(async (prisma) => {
      // Update deal
      const acceptedDeal = await prisma.deal.update({
        where: {
          campaignId: input.campaignId,
          id: input.dealId,
        },
        data: {
          status: "ACCEPTED",
        },
      });

      // Update campaign to have acceptedDeal
      await prisma.campaign.update({
        where: {
          id: input.campaignId,
        },
        data: {
          status: "AWAITING_BOOKING",
          selectedDealId: acceptedDeal.id, // connects acceptedDeal to selectedDeal
        },
      });

      // Set other deals to rejected.
      await prisma.deal.updateMany({
        where: {
          campaignId: input.campaignId,
          status: {
            not: "ACCEPTED",
          },
        },
        data: {
          status: "REJECTED",
        },
      });
    });

    // Grab all information based on the dealId:
    // * Info about the deal:
    //    - Address, Name, CONTENT Deal, phone number and nights they are staying
    // * hotel email
    // * info about influencer
    const dealInfo = await prisma.deal.findUnique({
      where: {
        id: input.dealId,
      },
      include: {
        influencer: { include: { user: true } },
        campaign: { include: { hotel: true } },
      },
    });

    // Need to manually fetch info about room since prisma doesn't have @relation for campaign and hotelRoomId.
    const hotelRoomId = dealInfo?.campaign?.hotelRoomId;
    const hotelRoomInfo = hotelRoomId
      ? await prisma.hotelRoom.findUnique({
          where: { id: hotelRoomId },
        })
      : null;

    const campaignInfo = dealInfo?.campaign;
    const hotelInfo = campaignInfo?.hotel;
    const infInfo = dealInfo?.influencer;

    // getting info on benefits relating to room and campaign deal
    const benefitsToCampaign = await prisma.benefitToCampaign.findMany({
      where: {
        campaignId: campaignInfo?.id,
      },
      include: {
        benefit: true, // get full benefit details
      },
    });

    const campaignBenefits = benefitsToCampaign.map((entry) => ({
      name: entry.benefit.name,
      description: entry.benefit.description,
      amount: entry.amount,
      price: entry.benefit.price,
      currency: entry.benefit.currency,
    }));

    // Below code is for this ticket: https://tree.taiga.io/project/rishabmahesh-nooon/us/14?kanban-status=10035343
    const toEmail = infInfo?.user.email;

    // Extract information about the campaign:
    // ** Info about influencer **
    const infName = infInfo?.user?.name!;

    // ** Info about hotel **
    const hotelName = hotelInfo?.name! || "placeholder hotel name";
    const hotelAddr = hotelInfo?.address! || "placeholder hotel address";
    const hotelEmail = hotelInfo?.email!;
    const hotelPhone = hotelInfo?.phone!;
    const contactEmail = dealInfo?.campaign.hotelContactEmail!; // for influencer to contact the hotel

    // ** Info about the room **
    const roomName = hotelRoomInfo?.name!;
    const roomDesc = hotelRoomInfo?.description!;
    const numOfNights = dealInfo?.nights!;

    // ** Info about the CONTENT DEAL **
    const posts = dealInfo?.posts!;
    const reels = dealInfo?.reels!;
    const stories = dealInfo?.stories!;

    const infInstructions = campaignInfo?.instructions_influencer!;

    // 4 possible values: SINGLE_PHOTO, MULTIPLE_PHOTO, REEL, STORY
    const contentTypeLabels = {
      SINGLE_PHOTO: "Single photo",
      MULTIPLE_PHOTOS_POST: "Multiple photos post",
      REEL: "Reel",
      STORY: "Story",
    } as const;

    type possibleContentTypes = keyof typeof contentTypeLabels;
    const mapVal = campaignInfo?.contentType! as possibleContentTypes;
    const contentType = contentTypeLabels[mapVal];

    const inspirations = dealInfo?.campaign?.inspiration_urls!; // string url

    // ** Info on posting guideline **
    type PostingGuideline = {
      dos: string;
      tone: string;
      donts: string;
      hashtags: string;
      accountsToTag: string;
    };

    const postingGuidelines =
      campaignInfo?.postingGuidelines! as PostingGuideline;
    const dos = postingGuidelines.dos;
    const donts = postingGuidelines.donts;
    const tone = postingGuidelines.tone;

    // hash tags and account tags can be multiple seperated by a comma:
    const hashTags = postingGuidelines.hashtags
      .split(",")
      .map((tag) => tag.trim()); // remove any potential white spaces between the commas
    const accountTags = postingGuidelines.accountsToTag
      .split(",")
      .map((tag) => tag.trim());

    // date range for the made deal:
    const startDate = dealInfo?.selected_booking_window_from!;
    const endDate = dealInfo?.selected_booking_window_to!;

    const dateRange = `${format(startDate, "MMMM d")} - ${format(endDate, "MMMM d, yyyy")}`;

    // potentially empty fields could be: hashTags, accountTags, roomAmeneties
    if (toEmail) {
      // render the email:
      const emailHtml = await render(
        InfluencerCampaignAcceptedEmail({
          infName, // string
          hotelName, // string
          hotelAddr, // string
          hotelEmail, // string
          hotelPhone, // string
          roomName, // string
          roomDesc, // string
          numOfNights, // number
          posts, // number
          reels, // number
          stories, // number
          infInstructions, // string
          contentType, // string
          dos, // string
          donts, // string
          tone, // string
          hashTags, // string[]
          accountTags, // string[]
          benefits: campaignBenefits,
          contactEmail, // string (for influencer)
          inspirations, // string[]
          dateRange, // string
        }),
      );

      try {
        await sendEmail(
          toEmail,
          `Influencer Deal Accepted: ${infName}`,
          emailHtml,
        );
      } catch (error) {
        console.error("Failed to send the email: ", error);
      }
    }
    revalidatePath(
      `/dashboard/hotel/${input.hotelId}/campaigns/${input.campaignId}`,
    );
  });

/**
 * When viewing a campaign, fetch deals by id. Extends hotelprocedure
 */
export const getCampaignDealsById = hotelProcedure
  .input(
    z.object({
      campaignId: z.string().min(1),
      currentPage: z.number(),
    }),
  )
  .handler(async ({ input }) => {
    return await prisma.deal.findMany({
      take: 10,
      skip: (input.currentPage - 1) * 10,
      where: {
        campaignId: input.campaignId,
        status: "PROPOSED",
      },
      include: {
        influencer: {
          include: {
            user: true,
          },
        },
      },
    });
  });

/**
 * Creates a new chat or returns existing chat between hotel user and influencer
 */
export const getOrCreateChat = hotelProcedure
  .input(
    z.object({
      targetUserId: z.string(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    try {
      const existingChat = await prisma.chat.findFirst({
        where: {
          OR: [
            {
              userAId: ctx.user.id,
              userBId: input.targetUserId,
            },
            {
              userAId: input.targetUserId,
              userBId: ctx.user.id,
            },
          ],
        },
        include: {
          userA: true,
          userB: true,
          messages: {
            orderBy: {
              createdAt: "desc",
            },
            take: 1,
          },
        },
      });

      if (existingChat) {
        return existingChat;
      }

      const newChat = await prisma.chat.create({
        data: {
          userAId: ctx.user.id,
          userBId: input.targetUserId,
        },
        include: {
          messages: true,
        },
      });
      return newChat;
    } catch (error) {
      console.error("Error in getOrCreateChat:", error);
      throw error;
    }
  });

export type GetOrCreateChatType = inferServerActionReturnData<
  typeof getOrCreateChat
>;

export const getChatMessages = hotelProcedure
  .input(
    z.object({
      chatId: z.string(),
      currentPage: z.number().min(0).max(2),
    }),
  )
  .handler(async ({ input }) => {
    const messages = await prisma.message.findMany({
      take: 10,
      skip: (input.currentPage - 1) * 10,
      where: {
        chatId: input.chatId,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        sender: true,
      },
    });

    return messages;
  });

export type GetChatMessagesType = inferServerActionReturnData<
  typeof getChatMessages
>;

export const sendMessage = hotelProcedure
  .input(
    z.object({
      chatId: z.string(),
      content: z.string().min(1),
      fileUrl: z.string().optional(),
      fileName: z.string().optional(),
      fileType: z.string().optional(),
      campaignName: z.string().optional(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    try {
      const messageCount = await prisma.message.count({
        where: { chatId: input.chatId },
      });
      const message = await prisma.message.create({
        data: {
          content: input.content,
          chatId: input.chatId,
          senderId: ctx.user.id,
          fileUrl: input.fileUrl,
          fileName: input.fileName,
          fileType: input.fileType,
        },
        include: {
          sender: true,
          chat: {
            include: {
              userA: true,
              userB: true,
            },
          },
        },
      });
      if (messageCount === 0) {
        const recipientUser =
          message.chat.userA.id === ctx.user.id
            ? message.chat.userB
            : message.chat.userA;

        const emailHtml = await render(
          NewChatMessageEmail(input.campaignName ?? "Campaign"),
        );
        try {
          sendEmail(recipientUser.email, "You have a new message", emailHtml);
        } catch (error) {
          console.error("Failed to send email:", error);
        }
      }
      return { success: true, data: message };
    } catch (error) {
      console.error("Failed to create message:", error);
      return {
        success: false,
        error: "Failed to send message. Please try again.",
      };
    }
  });

export type SendMessageType = inferServerActionReturnData<typeof sendMessage>;

export const editMessage = hotelProcedure
  .input(
    z.object({
      messageId: z.string(),
      content: z.string().min(1),
    }),
  )
  .handler(async ({ input, ctx }) => {
    const message = await prisma.message.update({
      where: {
        id: input.messageId,
      },
      data: {
        content: input.content,
        is_edited: true,
      },
      include: {
        sender: true,
      },
    });
    return message;
  });

export const deleteMessage = hotelProcedure
  .input(
    z.object({
      messageId: z.string(),
    }),
  )
  .handler(async ({ input, ctx }) => {
    const message = await prisma.message.delete({
      where: {
        id: input.messageId,
      },
      include: {
        sender: true,
      },
    });
    return message;
  });

export async function getUserById(userId: string | undefined) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
    },
  });
  return user;
}

export type DeleteMessageType = inferServerActionReturnData<
  typeof deleteMessage
>;
export type EditMessageType = inferServerActionReturnData<typeof editMessage>;

export const listHotelRoomsAndBenefits = hotelProcedure.handler(
  async ({ input }) => {
    return await prisma.hotel.findFirst({
      where: {
        id: input.hotelId,
      },
      select: {
        benefits: true,
        rooms: true,
      },
    });
  },
);

export const getAnalyticsByDealId = hotelProcedure
  .input(
    z.object({
      dealId: z.string().min(1),
    }),
  )
  .handler(async ({ input, ctx }) => {
    const deal = await prisma.deal.findFirst({
      where: {
        id: input.dealId,
      },
      include: {
        instaContents: {
          include: {
            insights: true,
          },
        },
      },
    });

    return deal;
  });

export const updateCampaignStatus = hotelProcedure
  .input(
    z.object({
      campaignId: z.string(),
      status: z.nativeEnum(CampaignStatus),
    }),
  )
  .handler(async ({ input }) => {
    const campaign = await prisma.campaign.update({
      where: { id: input.campaignId },
      data: { status: input.status },
    });

    revalidatePath(`/dashboard/hotel/${input.hotelId}/campaigns`);
    return campaign;
  });

export const getCurrentUsage = hotelProcedure.handler(async ({ ctx }) => {
  const [roomCount, campaignCount, benefitCount] = await Promise.all([
    prisma.hotelRoom.count({
      where: { hotelId: ctx.hotel.id },
    }),
    prisma.campaign.count({
      where: {
        hotelId: ctx.hotel.id,
        createdAt: {
          gte: startOfMonth(new Date()),
          lte: endOfMonth(new Date()),
        },
        status: {
          notIn: ["DRAFT"],
        },
      },
    }),
    prisma.benefit.count({
      where: {
        hotelId: ctx.hotel.id,
      },
    }),
  ]);
  console.log("usage", { roomCount, campaignCount, benefitCount });
  return {
    rooms: roomCount,
    campaignsThisMonth: campaignCount,
    benefitsThisMonth: benefitCount,
  };
});

export async function countCampaignsForHotel(hotelId: string) {
  // Count campaigns created this month
  const campaignsThisMonth = await prisma.campaign.count({
    where: {
      hotelId,
      createdAt: {
        gte: startOfMonth(new Date()),
        lte: endOfMonth(new Date()),
      },
    },
  });

  // Count total campaigns
  const totalCampaigns = await prisma.campaign.count({
    where: {
      hotelId,
    },
  });

  return { campaignsThisMonth, totalCampaigns };
}

export const getCampaignInsights = hotelProcedure
  .input(
    z.object({
      startDate: z.date().optional(),
    }),
  )
  .handler(async ({ ctx, input }) => {
    const campaigns = await prisma.campaign.findMany({
      where: {
        hotelId: ctx.hotel.id,
      },
      include: {
        deals: {
          include: {
            instaContents: {
              include: {
                insights: true,
                InstaContentInsightHistory: {
                  where: input.startDate
                    ? {
                        date: {
                          gte: input.startDate,
                        },
                      }
                    : undefined,
                },
              },
            },
          },
        },
      },
    });

    return campaigns;
  });
