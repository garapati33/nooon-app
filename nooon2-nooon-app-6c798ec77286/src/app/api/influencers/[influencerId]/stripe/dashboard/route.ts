import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/utils/getUserId";
import { prisma } from "@/utils/db/db";
import { stripe } from "@/utils/stripe/config";

export async function POST(
  request: NextRequest,
  { params }: { params: { influencerId: string } },
) {
  try {
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { influencerId } = params;

    // Verify the influencer belongs to the current user
    const influencer = await prisma.influencer.findFirst({
      where: {
        id: influencerId,
        userId: userId,
      },
    });

    if (!influencer || !influencer.stripeConnectAccountId) {
      return NextResponse.json(
        { error: "Stripe account not found" },
        { status: 404 },
      );
    }

    // Create login link for Stripe Express dashboard
    const loginLink = await stripe.accounts.createLoginLink(
      influencer.stripeConnectAccountId,
    );

    return NextResponse.json({ url: loginLink.url });
  } catch (error) {
    console.error("Stripe dashboard error:", error);
    return NextResponse.json(
      { error: "Failed to create dashboard link" },
      { status: 500 },
    );
  }
}
