import { NextResponse, type NextRequest } from "next/server";
import { prisma, DealStatus } from "@/utils/db/db";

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

  const { count } = await prisma.deal.deleteMany({
    where: {
      status: DealStatus.REJECTED,
      updatedAt: {
        lt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // Deals older than 14 days
      },
    },
  });

  return NextResponse.json({
    deleted: count,
  });
}
