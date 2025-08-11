import { prisma } from "@/utils/db/db";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ completed: true });
  }

  const organizationUser = await prisma.organizationUser.findUnique({
    where: { userId },
  });

  if (!organizationUser) {
    return NextResponse.json({ completed: true });
  }

  return NextResponse.json({
    completed:
      organizationUser.onboardingStage === "CAMPAIGN_CREATED" ||
      organizationUser.onboardingStage === "COMPLETED",
    stage: organizationUser.onboardingStage,
  });
}
