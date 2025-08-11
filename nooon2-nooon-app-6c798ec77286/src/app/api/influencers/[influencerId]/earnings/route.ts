import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/utils/db/db";

export async function GET(
  request: NextRequest,
  { params }: { params: { influencerId: string } },
) {
  try {
    const influencerId = params.influencerId;

    // Fetch all content purchases for this influencer
    const purchases = await prisma.contentPurchase.findMany({
      where: {
        asset: {
          deal: {
            influencerId: influencerId,
          },
        },
      },
      include: {
        asset: {
          select: {
            id: true,
            fileName: true,
            type: true,
            url: true,
          },
        },
        hotel: {
          select: {
            id: true,
            name: true,
          },
        },
        payout: {
          select: {
            id: true,
            status: true,
            amount: true,
            stripeTransferId: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Calculate statistics
    const platformFeeRate = 0.2; // 20% platform fee
    const stats = {
      totalEarnings: 0,
      pendingPayouts: 0,
      completedPayouts: 0,
      totalSales: purchases.length,
    };

    purchases.forEach((purchase) => {
      const influencerEarning = purchase.amount * (1 - platformFeeRate);
      stats.totalEarnings += influencerEarning;

      if (purchase.payout) {
        if (purchase.payout.status === "COMPLETED") {
          stats.completedPayouts += purchase.payout.amount;
        } else if (purchase.payout.status === "PENDING") {
          stats.pendingPayouts += purchase.payout.amount;
        }
      } else {
        // No payout record means it's pending
        stats.pendingPayouts += influencerEarning;
      }
    });

    return NextResponse.json({
      purchases,
      stats,
    });
  } catch (error) {
    console.error("Error fetching influencer earnings:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
