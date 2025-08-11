import { NextRequest, NextResponse } from "next/server";
import { getContentPurchaseStatsByDeal } from "@/actions/hotel/contentPurchaseActions";

export async function GET(
  request: NextRequest,
  { params }: { params: { dealId: string } },
) {
  try {
    const stats = await getContentPurchaseStatsByDeal(params.dealId);
    return NextResponse.json(stats);
  } catch (error) {
    console.error("Error fetching purchase stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch purchase stats" },
      { status: 500 },
    );
  }
}
