import { prisma } from "@/utils/db/db";
import {
  $Enums,
  Deal,
  InstaContent,
  InstaContentInsightHistory,
} from "@prisma/client";
import { getAnalyticsByMediaId } from "@/utils/instagram";
import { subDays } from "date-fns";

interface DailyMetric {
  reach: number;
  likes: number;
  comments: number;
  shares: number;
  impressions: number;
}

interface DailyMetrics {
  [key: string]: DailyMetric;
}

export async function updateCampaignAnalyticsSummary(
  campaignId: string,
  hotelId: string,
) {
  // Get all insights for the campaign
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    include: {
      deals: {
        include: {
          instaContents: {
            include: {
              InstaContentInsightHistory: true,
            },
          },
        },
      },
    },
  });

  if (!campaign) return null;

  // Calculate totals
  const totals = {
    totalReach: 0,
    totalLikes: 0,
    totalShares: 0,
    totalComments: 0,
    totalImpressions: 0,
    totalSaved: 0,
    totalProfileVisits: 0,
  };
  campaign.deals.forEach(
    (deal: {
      instaContents: {
        id: string;
        type: $Enums.InstaContentType;
        url: string;
        dealId: string | null;
        mediaId: string | null;
        InstaContentInsightHistory: InstaContentInsightHistory[];
      }[];
    }) => {
      deal.instaContents.forEach((content) => {
        content.InstaContentInsightHistory.forEach((insight) => {
          switch (insight.name) {
            case "reach":
              totals.totalReach += insight.value;
              break;
            case "likes":
              totals.totalLikes += insight.value;
              break;
            case "shares":
              totals.totalShares += insight.value;
              break;
            case "comments":
              totals.totalComments += insight.value;
              break;
            case "impressions":
              totals.totalImpressions += insight.value;
              break;
            case "plays":
              // Count plays as impressions for reels
              totals.totalImpressions += insight.value;
              break;
            case "saved":
              totals.totalSaved += insight.value;
              break;
            case "profile_visits":
              totals.totalProfileVisits += insight.value;
              break;
          }
        });
      });
    },
  );

  // Update or create analytics summary
  return prisma.campaignAnalyticsSummary.upsert({
    where: { campaignId },
    create: {
      campaignId,
      hotelId,
      ...totals,
    },
    update: {
      ...totals,
      lastUpdated: new Date(),
    },
  });
}

export async function getHotelAnalyticsSummary(
  hotelId: string,
  period: string = "alltime",
) {
  // Calculate period dates
  const now = new Date();
  let startDate = new Date(0); // Default to all time

  switch (period) {
    case "7days":
      startDate = subDays(now, 7);
      break;
    case "30days":
      startDate = subDays(now, 30);
      break;
    case "60days":
      startDate = subDays(now, 60);
      break;
    case "90days":
      startDate = subDays(now, 90);
      break;
  }

  // Get insights within the period
  const insights = await prisma.instaContentInsightHistory.findMany({
    where: {
      InstaContent: {
        Deal: {
          campaign: { hotelId },
        },
      },
      date: {
        gte: startDate,
      },
    },
    orderBy: {
      date: "asc",
    },
  });

  // Calculate totals
  const totals = {
    totalReach: 0,
    totalLikes: 0,
    totalShares: 0,
    totalComments: 0,
    totalImpressions: 0,
    totalSaved: 0,
    totalProfileVisits: 0,
  };

  insights.forEach((insight) => {
    switch (insight.name) {
      case "reach":
        totals.totalReach += insight.value;
        break;
      case "likes":
        totals.totalLikes += insight.value;
        break;
      case "shares":
        totals.totalShares += insight.value;
        break;
      case "comments":
        totals.totalComments += insight.value;
        break;
      case "impressions":
        totals.totalImpressions += insight.value;
        break;
      case "plays":
        // Count plays as impressions for reels
        totals.totalImpressions += insight.value;
        break;
      case "saved":
        totals.totalSaved += insight.value;
        break;
      case "profile_visits":
        totals.totalProfileVisits += insight.value;
        break;
    }
  });

  const totalCampaigns = await prisma.campaign.count({
    where: { hotelId },
  });

  // Calculate percentage changes (simplified for now)
  const percentageChanges = {
    reach: 0,
    impressions: 0,
    engagement: 0,
  };

  return {
    ...totals,
    totalCampaigns,
    percentageChanges,
  };
}

export async function updateAllHotelAnalytics(hotelId: string) {
  const campaigns = await prisma.campaign.findMany({
    where: { hotelId },
    include: {
      deals: {
        include: {
          instaContents: {
            include: {
              InstaContentInsightHistory: true,
            },
          },
        },
      },
    },
  });

  for (const campaign of campaigns) {
    await updateCampaignAnalyticsSummary(campaign.id, hotelId);
  }

  return true;
}

interface InsightItem {
  name: string;
  value: number;
  title: string;
  description: string;
  id: string;
  instaContentId: string;
}

export async function refreshAllAnalytics(hotelId: string) {
  // Get all influencers and their content for this hotel
  const campaigns = await prisma.campaign.findMany({
    where: { hotelId },
    include: {
      deals: {
        include: {
          influencer: true,
          instaContents: {
            include: {
              InstaContentInsightHistory: {
                orderBy: {
                  date: "desc",
                },
                take: 1, // Get most recent only for comparison
              },
            },
          },
        },
      },
    },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0); // Set to start of day for comparison

  let updatedCount = 0;
  let totalContent = 0;

  for (const campaign of campaigns) {
    for (const deal of campaign.deals) {
      if (!deal.influencer.instagramToken) continue;

      for (const content of deal.instaContents) {
        totalContent++;
        if (!content.mediaId) continue;

        // Get the most recent insight from history (if exists)
        const latestInsight = content.InstaContentInsightHistory[0];
        const lastUpdateDate = latestInsight
          ? new Date(latestInsight.date)
          : null;

        // Only refresh if no history or it's been 24+ hours since last update
        const shouldRefresh =
          !lastUpdateDate ||
          today.getTime() - lastUpdateDate.getTime() >= 24 * 60 * 60 * 1000;

        if (shouldRefresh) {
          // Fetch fresh analytics from Instagram
          const analytics = await getAnalyticsByMediaId(
            deal.influencer.instagramToken,
            content.mediaId,
            content.type,
          );

          if (analytics?.data) {
            updatedCount++;
            const mapped = analytics.data.map((item: any) => {
              const value = item.values[0].value;
              // For reels, use total_interactions as impressions since video_views is no longer available
              const name =
                content.type === "REEL" && item.name === "total_interactions"
                  ? "impressions"
                  : item.name;

              return {
                name,
                value: value,
                title: item.title,
                description: item.description,
                id: `${content.id}-${name}`,
                instaContentId: content.id,
              };
            });

            // Always update current insights
            await prisma.$transaction(
              mapped.map((item: any) =>
                prisma.instaContentInsight.upsert({
                  where: { id: item.id },
                  create: item,
                  update: { value: item.value },
                }),
              ),
            );

            // Add a new history entry for today
            await prisma.$transaction(
              mapped.map((item: any) =>
                prisma.instaContentInsightHistory.create({
                  data: {
                    name: item.name,
                    value: item.value,
                    title: item.title,
                    description: item.description,
                    instaContentId: item.instaContentId,
                    date: new Date(),
                  },
                }),
              ),
            );
          }
        }
      }
    }

    // Update campaign summary after refreshing all content
    await updateCampaignAnalyticsSummary(campaign.id, hotelId);
  }

  console.log(
    `Analytics refresh: Updated ${updatedCount} of ${totalContent} content items`,
  );
  return { updatedCount, totalContent };
}
