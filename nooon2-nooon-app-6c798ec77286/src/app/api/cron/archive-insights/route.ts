import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/utils/db/db";
import { Prisma } from "@prisma/client";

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

  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  try {
    // Find insights older than 90 days
    const oldInsights = await prisma.instaContentInsightHistory.findMany({
      where: {
        date: {
          lt: ninetyDaysAgo,
        },
        // 'archived' field will be used after schema update
      },
      take: 1000, // Process in batches to avoid timeout
      orderBy: {
        date: "asc",
      },
    });

    console.log(
      `Found ${oldInsights.length} insights older than 90 days to archive`,
    );

    if (oldInsights.length === 0) {
      return NextResponse.json({
        message: "No insights to archive",
        success: true,
      });
    }

    // Get content IDs from insights (using unique values)
    const contentIds = Array.from(
      new Set(oldInsights.map((insight) => insight.instaContentId)),
    );

    // Fetch related content with campaign info
    const contents = await prisma.instaContent.findMany({
      where: {
        id: { in: contentIds },
      },
      include: {
        Deal: {
          include: {
            campaign: true,
          },
        },
      },
    });

    // Update insights with raw SQL (until schema is updated)
    const insightIds = oldInsights
      .map((insight) => `'${insight.id}'`)
      .join(",");
    await prisma.$executeRawUnsafe(
      `UPDATE "InstaContentInsightHistory" SET "archived" = true WHERE "id" IN (${insightIds})`,
    );

    // Track affected campaigns for reporting
    const campaignsAffected = new Set();
    contents.forEach((content) => {
      if (content.Deal?.campaign?.id) {
        campaignsAffected.add(content.Deal.campaign.id);
      }
    });

    return NextResponse.json({
      success: true,
      message: `Archived ${oldInsights.length} insights from ${campaignsAffected.size} campaigns`,
      details: {
        insightsArchived: oldInsights.length,
        campaignsAffected: Array.from(campaignsAffected),
      },
    });
  } catch (error) {
    console.error("Error archiving old insights:", error);
    return NextResponse.json(
      {
        error: "Failed to archive old insights",
        details: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}
