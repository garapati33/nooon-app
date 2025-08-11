import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/utils/getUserId";
import { prisma } from "@/utils/db/db";
import { stripe } from "@/utils/stripe/config";

export async function POST(request: NextRequest) {
  try {
    console.log("🔧 DEBUG: NODE_ENV =", process.env.NODE_ENV);
    console.log(
      "🔧 DEBUG: STRIPE_SECRET_KEY starts with =",
      process.env.STRIPE_SECRET_KEY?.substring(0, 10),
    );
    console.log(
      "🔧 DEBUG: STRIPE_SECRET_KEY_LIVE exists =",
      !!process.env.STRIPE_SECRET_KEY_LIVE,
    );

    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user details for email
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { contentId, hotelId, price } = await request.json();

    // Verify the content exists and get details
    const content = await prisma.contentAsset.findFirst({
      where: {
        id: contentId,
        deal: {
          campaign: {
            hotelId: hotelId,
          },
          status: { in: ["COMPLETED", "ACCEPTED"] },
        },
      },
      include: {
        deal: {
          include: {
            influencer: {
              select: {
                id: true,
                instagram: true,
              },
            },
          },
        },
        listing: {
          select: {
            price: true,
            licenseType: true,
          },
        },
      },
    });

    if (!content || !content.listing) {
      return NextResponse.json({ error: "Content not found" }, { status: 404 });
    }

    // Check if already purchased
    const existingPurchase = await prisma.contentPurchase.findFirst({
      where: {
        assetId: contentId,
        hotelId: hotelId,
      },
    });

    if (existingPurchase) {
      return NextResponse.json(
        { error: "Content already purchased" },
        { status: 400 },
      );
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: content.fileName,
              description: `Content by @${content.deal.influencer.instagram}`,
            },
            unit_amount: Math.round(content.listing.price * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/hotel/${hotelId}/content?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/hotel/${hotelId}/content?canceled=true`,
      metadata: {
        contentId,
        hotelId,
        influencerId: content.deal.influencer.id,
        price: content.listing.price.toString(),
      },
      customer_email: user.email,
    });

    console.log("🔧 DEBUG: Created session =", session.id);
    console.log("🔧 DEBUG: Session mode =", session.mode);
    console.log("🔧 DEBUG: Session metadata =", session.metadata);
    console.log("🔧 DEBUG: Session URL =", session.url);

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 },
    );
  }
}
