import { prisma } from "@/utils/db/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Delete all history records
    await prisma.instaContentInsightHistory.deleteMany({});

    // Then run the backfill
    const currentInsights = await prisma.instaContentInsight.findMany();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const created = await prisma.$transaction(async (tx) => {
      const createdRecords = [];
      for (const insight of currentInsights) {
        const record = await tx.instaContentInsightHistory.create({
          data: {
            name: insight.name,
            value: insight.value,
            title: insight.title,
            description: insight.description,
            instaContentId: insight.instaContentId,
            date: today,
          },
        });
        createdRecords.push(record);
      }
      return createdRecords;
    });

    return NextResponse.json({
      message: `Cleaned up history and created ${created.length} new records`,
      success: true,
    });
  } catch (error) {
    console.error("Cleanup error:", error);
    return NextResponse.json(
      {
        error: "Failed to cleanup history",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
