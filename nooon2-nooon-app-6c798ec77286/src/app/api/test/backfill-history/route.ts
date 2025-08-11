import { NextResponse } from "next/server";
import { prisma } from "@/utils/db/db";
export async function GET() {
  try {
    // Get all existing insights
    const currentInsights = await prisma.instaContentInsight.findMany();

    // Create history records for each existing insight
    await prisma.$transaction(async (tx) => {
      for (const insight of currentInsights) {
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
      }
    });

    return NextResponse.json({
      message: `Created ${currentInsights.length} history records`,
      success: true,
    });
  } catch (error) {
    console.error("Backfill error:", error);
    return NextResponse.json(
      {
        error: "Failed to backfill history",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
