import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/utils/db/db";

export async function POST(
  request: NextRequest,
  { params }: { params: { purchaseId: string } },
) {
  try {
    const { receiptUrl } = await request.json();
    const purchaseId = params.purchaseId;

    if (!receiptUrl || typeof receiptUrl !== "string") {
      return NextResponse.json(
        { error: "Payout reference is required" },
        { status: 400 },
      );
    }

    // Find the purchase
    const purchase = await prisma.contentPurchase.findUnique({
      where: { id: purchaseId },
      include: {
        payout: true,
        asset: {
          include: {
            deal: {
              include: {
                influencer: {
                  include: {
                    user: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!purchase) {
      return NextResponse.json(
        { error: "Purchase not found" },
        { status: 404 },
      );
    }

    const platformFeeRate = 0.2; // 20% platform fee
    const platformFee = purchase.amount * platformFeeRate;
    const influencerPayout = purchase.amount - platformFee;

    // Create or update payout record
    if (purchase.payout) {
      // Update existing payout
      await prisma.payout.update({
        where: { id: purchase.payout.id },
        data: {
          status: "COMPLETED",
          stripeTransferId: receiptUrl, // Store reference/notes in this field
        },
      });
    } else {
      // Create new payout record
      await prisma.payout.create({
        data: {
          purchaseId: purchase.id,
          influencerId: purchase.asset.deal.influencer.id,
          amount: influencerPayout,
          platformFee: platformFee,
          status: "COMPLETED",
          stripeTransferId: receiptUrl, // Store reference/notes in this field
        },
      });
    }

    return NextResponse.json({
      message: "Payout marked as paid successfully",
      reference: receiptUrl,
    });
  } catch (error) {
    console.error("Error marking payout as paid:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
