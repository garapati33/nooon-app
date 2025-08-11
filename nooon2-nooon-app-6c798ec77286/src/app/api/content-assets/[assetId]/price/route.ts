import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/utils/db/db";
import { createClient } from "@/utils/supabase/server";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { assetId: string } },
) {
  try {
    const supabase = createClient();
    const { data, error } = await supabase.auth.getUser();

    if (error || !data?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { assetId } = params;
    const { price } = await request.json();

    if (!price || price <= 0) {
      return NextResponse.json(
        { error: "Price must be greater than 0" },
        { status: 400 },
      );
    }

    // First, check if the asset exists and belongs to the current user
    const asset = await prisma.contentAsset.findFirst({
      where: {
        id: assetId,
        deal: {
          influencer: {
            userId: data.user.id,
          },
        },
      },
      include: {
        listing: true,
      },
    });

    if (!asset) {
      return NextResponse.json(
        { error: "Asset not found or unauthorized" },
        { status: 404 },
      );
    }

    // Update the price in the ContentListing table
    if (asset.listing) {
      await prisma.contentListing.update({
        where: { id: asset.listing.id },
        data: { price: parseFloat(price.toString()) },
      });
    } else {
      // Create a new listing if it doesn't exist
      await prisma.contentListing.create({
        data: {
          assetId: assetId,
          price: parseFloat(price.toString()),
          licenseType: "BUY", // Default license type
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating price:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
