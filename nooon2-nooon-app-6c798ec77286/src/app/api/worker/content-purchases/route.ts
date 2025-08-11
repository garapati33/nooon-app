import { NextRequest, NextResponse } from "next/server";
import { getAllContentPurchasesWithPayouts } from "@/actions/nooon-worker/payoutActions";

export async function GET(request: NextRequest) {
  try {
    const purchases = await getAllContentPurchasesWithPayouts();

    const response = NextResponse.json(purchases);

    // Add cache control headers to prevent caching
    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate",
    );
    response.headers.set("Pragma", "no-cache");
    response.headers.set("Expires", "0");

    return response;
  } catch (error) {
    console.error("Error fetching content purchases:", error);
    return NextResponse.json(
      { error: "Failed to fetch content purchases" },
      { status: 500 },
    );
  }
}
