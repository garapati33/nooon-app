import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/utils/db/db";
import { getAnalyticsByMediaId } from "@/utils/instagram";
import { updateCampaignAnalyticsSummary } from "@/actions/campaign/analyticsActions";

export async function GET(request: NextRequest) {
  if (
    request.headers.get("Authorization") !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json(
      {
        error: "Unauthorized",
      },
      {
        status: 401,
      },
    );
  }

  const influencers = await prisma.influencer.findMany({
    include: {
      deals: {
        include: {
          instaContents: true,
        },
      },
    },
  });

  for (const influencer of influencers) {
    if (!influencer.instagramToken) {
      continue;
    }

    for (const deal of influencer.deals) {
      for (const instaContent of deal.instaContents) {
        if (!instaContent.mediaId) {
          continue;
        }
        const analytics = await getAnalyticsByMediaId(
          influencer.instagramToken!,
          instaContent.mediaId,
          instaContent.type,
        );

        if (analytics.data) {
          const mapped = analytics.data.map((item: any) => {
            const value = item.values[0].value;
            delete item.values;
            delete item.period;

            return {
              name: item.name,
              value: value,
              title: item.title,
              description: item.description,
              insightId: item.id,
              instaContentId: instaContent.id,
            };
          });

          await prisma.$transaction(async (tx) => {
            for (const insight of mapped) {
              await tx.instaContentInsight.upsert({
                where: { id: insight.insightId },
                create: {
                  id: insight.insightId,
                  name: insight.name,
                  title: insight.title,
                  description: insight.description,
                  value: insight.value,
                  instaContentId: insight.instaContentId,
                },
                update: {
                  value: insight.value,
                },
              });

              await tx.instaContentInsightHistory.create({
                data: {
                  name: insight.name,
                  value: insight.value,
                  title: insight.title,
                  description: insight.description,
                  instaContentId: insight.instaContentId,
                  date: new Date(),
                },
              });

              // Get campaign and hotelId through deal relation
              const instaContent = await tx.instaContent.findUnique({
                where: { id: insight.instaContentId },
                include: { Deal: { include: { campaign: true } } },
              });

              if (instaContent?.Deal?.campaign) {
                await updateCampaignAnalyticsSummary(
                  instaContent.Deal.campaign.id,
                  instaContent.Deal.campaign.hotelId,
                );
              }
            }
          });
        }
      }
    }
  }

  return NextResponse.json({});
}
