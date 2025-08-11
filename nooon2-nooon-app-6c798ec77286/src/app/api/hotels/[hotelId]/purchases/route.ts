import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/utils/db/db";
import { createClient } from "@/utils/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: { hotelId: string } },
) {
  try {
    // Check authentication
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { hotelId } = params;
    console.log("🔍 Fetching purchases for hotelId:", hotelId);

    // First, let's check if there are ANY ContentPurchase records
    const totalPurchases = await prisma.contentPurchase.count();
    console.log(
      "📊 Total ContentPurchase records in database:",
      totalPurchases,
    );

    // Check purchases for this specific hotel (without status filter first)
    const allHotelPurchases = await prisma.contentPurchase.findMany({
      where: {
        hotelId: hotelId,
      },
    });
    console.log(
      "🏨 All purchases for this hotel (any status):",
      allHotelPurchases.length,
    );

    // Fetch purchased content for this hotel
    const purchases = await prisma.contentPurchase.findMany({
      where: {
        hotelId: hotelId,
        status: "COMPLETED",
      },
      include: {
        asset: {
          include: {
            listing: true,
            deal: {
              include: {
                influencer: {
                  select: {
                    id: true,
                    instagram: true,
                    profile_picture: true,
                  },
                },
                campaign: {
                  select: {
                    id: true,
                    name: true,
                    status: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    console.log("✅ Completed purchases for this hotel:", purchases.length);
    console.log("✅ Purchases data:", purchases);

    return NextResponse.json(purchases);
  } catch (error) {
    console.error("Error fetching hotel purchases:", error);
    return NextResponse.json(
      { error: "Failed to fetch purchases" },
      { status: 500 },
    );
  }
}
