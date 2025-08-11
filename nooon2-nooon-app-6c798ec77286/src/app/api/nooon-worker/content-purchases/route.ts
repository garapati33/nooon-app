import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/utils/db/db";

export async function GET(request: NextRequest) {
  try {
    const purchases = await prisma.contentPurchase.findMany({
      include: {
        asset: {
          include: {
            deal: {
              include: {
                influencer: {
                  include: {
                    user: {
                      select: {
                        name: true,
                        email: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        hotel: {
          select: {
            id: true,
            name: true,
          },
        },
        payout: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(purchases);
  } catch (error) {
    console.error("Error fetching content purchases:", error);
    return NextResponse.json(
      { error: "Failed to fetch content purchases" },
      { status: 500 },
    );
  }
}
