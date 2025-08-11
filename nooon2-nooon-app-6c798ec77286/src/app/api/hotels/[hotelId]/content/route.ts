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

    // Fetch content assets from both COMPLETED and ACCEPTED deals
    const contentAssets = await prisma.contentAsset.findMany({
      where: {
        deal: {
          campaign: {
            hotelId: hotelId,
          },
          status: {
            in: ["COMPLETED", "ACCEPTED"],
          },
        },
      },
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
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(contentAssets);
  } catch (error) {
    console.error("Error fetching hotel content:", error);
    return NextResponse.json(
      { error: "Failed to fetch content" },
      { status: 500 },
    );
  }
}
