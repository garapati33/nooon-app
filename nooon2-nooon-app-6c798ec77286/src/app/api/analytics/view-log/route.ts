import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/utils/db/db";

export async function POST(request: NextRequest) {
  const { userId, campaignId } = await request.json();
  if (!userId || !campaignId) {
    return NextResponse.json(
      { error: "Missing userId or campaignId" },
      { status: 400 },
    );
  }
  await prisma.analyticsViewLog.create({
    data: { userId, campaignId },
  });
  return NextResponse.json({ success: true });
}
