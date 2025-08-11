import { NextResponse, type NextRequest } from "next/server";
import { refreshAllAnalytics } from "@/actions/campaign/analyticsActions";

export async function POST(request: NextRequest) {
  try {
    const { hotelId } = await request.json();

    if (!hotelId) {
      return NextResponse.json(
        { error: "Hotel ID is required" },
        { status: 400 },
      );
    }

    await refreshAllAnalytics(hotelId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating analytics:", error);
    return NextResponse.json(
      { error: "Failed to update analytics" },
      { status: 500 },
    );
  }
}
