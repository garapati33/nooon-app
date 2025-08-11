import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/utils/getUserId";
import { prisma } from "@/utils/db/db";
import Stripe from "stripe";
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
    console.log("🔄 Starting Stripe onboarding for influencer:", influencerId);

    // Parse request body to get country if provided
    let requestBody: { country?: string } = {};
    try {
      const bodyText = await request.text();
      if (bodyText) {
        requestBody = JSON.parse(bodyText);
      }
    } catch (e) {
      // If parsing fails, continue with empty body
      console.log("📝 No request body or invalid JSON, using defaults");
    }

    // Verify the influencer belongs to the current user
    const influencer = await prisma.influencer.findFirst({
      where: {
        id: influencerId,
        userId: userId,
      },
      include: {
        user: {
          select: {
            email: true,
            name: true,
          },
        },
      },
    });

    if (!influencer) {
      return NextResponse.json(
        { error: "Influencer not found" },
        { status: 404 },
      );
    }

    let accountId = influencer.stripeConnectAccountId;

    // Create Stripe Connect account if it doesn't exist
    if (!accountId) {
      console.log(
        "Creating new Stripe Connect account for influencer:",
        influencerId,
      );

      try {
        // Get country - prioritize request body, then headers, then default to US
        let country = requestBody.country || "US";

        if (!requestBody.country) {
          // Only use header detection if no country was explicitly provided
          const countryHeader =
            request.headers.get("cf-ipcountry") ||
            request.headers.get("x-country-code") ||
            request.headers.get("cloudfront-viewer-country");
          country = countryHeader || "US";
        }

        console.log(
          `🌍 Using country: ${country} (from ${requestBody.country ? "request body" : "headers/default"})`,
        );

        // Stripe Connect supported countries (45+ countries)
        const STRIPE_SUPPORTED_COUNTRIES = [
          // Americas
          "US",
          "CA",
          "MX",
          "BR",
          "CL",
          "CO",
          "CR",
          "UY",
          // Europe
          "AT",
          "BE",
          "BG",
          "HR",
          "CY",
          "CZ",
          "DK",
          "EE",
          "FI",
          "FR",
          "DE",
          "GR",
          "HU",
          "IE",
          "IT",
          "LV",
          "LT",
          "LU",
          "MT",
          "NL",
          "NO",
          "PL",
          "PT",
          "RO",
          "SK",
          "SI",
          "ES",
          "SE",
          "CH",
          "GB",
          // Asia-Pacific
          "AU",
          "HK",
          "JP",
          "MY",
          "NZ",
          "SG",
          "TH",
          // Middle East & India
          "AE",
          "IN",
        ];

        // Handle special cases and country mappings
        const COUNTRY_MAPPINGS: { [key: string]: string } = {
          AX: "FI", // Åland Islands -> Finland
          GF: "FR", // French Guiana -> France
          GP: "FR", // Guadeloupe -> France
          MQ: "FR", // Martinique -> France
          RE: "FR", // Réunion -> France
          YT: "FR", // Mayotte -> France
          BL: "FR", // Saint Barthélemy -> France
          MF: "FR", // Saint Martin -> France
          PM: "FR", // Saint Pierre and Miquelon -> France
          WF: "FR", // Wallis and Futuna -> France
          PF: "FR", // French Polynesia -> France
          NC: "FR", // New Caledonia -> France
          TF: "FR", // French Southern Territories -> France
          GI: "GB", // Gibraltar -> United Kingdom
          IM: "GB", // Isle of Man -> United Kingdom
          JE: "GB", // Jersey -> United Kingdom
          GG: "GB", // Guernsey -> United Kingdom
          FK: "GB", // Falkland Islands -> United Kingdom
          SH: "GB", // Saint Helena -> United Kingdom
          TC: "GB", // Turks and Caicos Islands -> United Kingdom
          VG: "GB", // British Virgin Islands -> United Kingdom
          BM: "GB", // Bermuda -> United Kingdom
          KY: "GB", // Cayman Islands -> United Kingdom
          MS: "GB", // Montserrat -> United Kingdom
          PN: "GB", // Pitcairn Islands -> United Kingdom
          GS: "GB", // South Georgia -> United Kingdom
          IO: "GB", // British Indian Ocean Territory -> United Kingdom
          AI: "GB", // Anguilla -> United Kingdom
        };

        // Apply country mapping if needed
        if (COUNTRY_MAPPINGS[country]) {
          console.log(
            `🗺️ Mapping country ${country} to ${COUNTRY_MAPPINGS[country]}`,
          );
          country = COUNTRY_MAPPINGS[country];
        }

        // If country is still not supported, default to US for now
        // In production, you might want to ask the user to select their country
        if (!STRIPE_SUPPORTED_COUNTRIES.includes(country)) {
          console.log(
            `⚠️ Country ${country} not supported by Stripe, defaulting to US`,
          );
          country = "US";
        }

        console.log(`🌍 Using country: ${country} for Stripe account creation`);

        // Different countries may require different capabilities
        const getCapabilitiesForCountry = (countryCode: string) => {
          // Countries that require both card_payments and transfers
          const CARD_PAYMENT_REQUIRED = [
            "US",
            "CA",
            "GB",
            "AU",
            "FR",
            "DE",
            "ES",
            "IT",
            "NL",
            "BE",
          ];

          // Countries that need recipient service agreement for transfers only
          const RECIPIENT_AGREEMENT_COUNTRIES = ["FI", "SE", "NO", "DK"];

          if (CARD_PAYMENT_REQUIRED.includes(countryCode)) {
            return {
              card_payments: { requested: true },
              transfers: { requested: true },
            };
          } else if (RECIPIENT_AGREEMENT_COUNTRIES.includes(countryCode)) {
            // For Nordic countries, request both capabilities to avoid recipient agreement complexity
            return {
              card_payments: { requested: true },
              transfers: { requested: true },
            };
          } else {
            // For most other countries, transfers capability is sufficient
            return {
              transfers: { requested: true },
            };
          }
        };

        const account = await stripe.accounts.create({
          type: "express",
          country: country,
          email: influencer.user.email,
          capabilities: getCapabilitiesForCountry(country),
          business_type: "individual",
          metadata: {
            influencerId: influencer.id,
            userId: userId,
            country: country,
          },
        });

        if (!account || !account.id) {
          throw new Error(
            "Failed to create Stripe account - no account ID returned",
          );
        }

        accountId = account.id;
        console.log(
          "✅ Created Stripe account:",
          accountId,
          "for country:",
          country,
        );

        // Save the account ID to the database
        await prisma.influencer.update({
          where: { id: influencerId },
          data: { stripeConnectAccountId: accountId },
        });

        console.log("✅ Saved account ID to database");
      } catch (accountCreationError) {
        console.error(
          "❌ Failed to create Stripe account:",
          accountCreationError,
        );
        return NextResponse.json(
          {
            error: "Failed to create Stripe Connect account",
            details:
              accountCreationError instanceof Error
                ? accountCreationError.message
                : "Unknown error",
          },
          { status: 500 },
        );
      }
    }

    // Verify account exists before creating link
    if (!accountId) {
      return NextResponse.json(
        {
          error: "No Stripe account ID available",
        },
        { status: 400 },
      );
    }

    console.log("Creating account link for account:", accountId);

    try {
      // Get the base URL for redirects
      const baseUrl =
        process.env.NEXT_PUBLIC_BASE_URL || "https://localhost:3000";

      // Create account link for onboarding
      const accountLink = await stripe.accountLinks.create({
        account: accountId,
        refresh_url: `${baseUrl}/dashboard/influencer/edit?refresh=true`,
        return_url: `${baseUrl}/influencer/stripe/complete?influencerId=${influencerId}`,
        type: "account_onboarding",
      });

      if (!accountLink || !accountLink.url) {
        throw new Error("Failed to create account link - no URL returned");
      }

      console.log("✅ Account link created:", accountLink.url);

      return NextResponse.json({ url: accountLink.url });
    } catch (linkCreationError) {
      console.error("❌ Failed to create account link:", linkCreationError);
      return NextResponse.json(
        {
          error: "Failed to create onboarding link",
          details:
            linkCreationError instanceof Error
              ? linkCreationError.message
              : "Unknown error",
        },
        { status: 500 },
      );
    }
  } catch (error) {
    console.error("Stripe onboarding error:", error);

    // Log the full error details for debugging
    if (error instanceof Stripe.errors.StripeError) {
      console.error("Stripe error details:", {
        type: error.type,
        code: error.code,
        message: error.message,
        statusCode: error.statusCode,
        requestId: error.requestId,
      });
    }

    return NextResponse.json(
      {
        error: "Failed to create onboarding link",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
