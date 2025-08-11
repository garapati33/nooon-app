import { NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/utils/stripe/config";

export async function GET() {
  try {
    // Check if Stripe key exists
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        {
          error: "STRIPE_SECRET_KEY not found in environment variables",
        },
        { status: 500 },
      );
    }

    // Initialize Strip
    // Test Stripe connection by listing payment methods (should work in test mode)
    const paymentMethods = await stripe.paymentMethods.list({
      limit: 1,
    });

    return NextResponse.json({
      success: true,
      testMode: process.env.STRIPE_SECRET_KEY.startsWith("sk_test_"),
      stripeConnected: true,
      message: "Stripe connection successful",
    });
  } catch (error) {
    console.error("Stripe test error:", error);
    return NextResponse.json(
      {
        error: "Stripe connection failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
