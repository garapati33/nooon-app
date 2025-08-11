import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/utils/db/db";
import { PayoutStatus } from "@prisma/client";

export async function POST(
  request: NextRequest,
  { params }: { params: { purchaseId: string } },
) {
  try {
    const { purchaseId } = params;

    // Find the content purchase
    const purchase = await prisma.contentPurchase.findUnique({
      where: { id: purchaseId },
      include: { payout: true },
    });

    if (!purchase) {
      return NextResponse.json(
        { error: "Purchase not found" },
        { status: 404 },
      );
    }

    if (!purchase.payout) {
      return NextResponse.json(
        { error: "No payout found for this purchase" },
        { status: 404 },
      );
    }

    // Update the payout status to completed
    const updatedPayout = await prisma.payout.update({
      where: { id: purchase.payout.id },
      data: {
        status: PayoutStatus.COMPLETED,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(updatedPayout);
  } catch (error) {
    console.error("Error marking payout as paid:", error);
    return NextResponse.json(
      { error: "Failed to mark payout as paid" },
      { status: 500 },
    );
  }
}
