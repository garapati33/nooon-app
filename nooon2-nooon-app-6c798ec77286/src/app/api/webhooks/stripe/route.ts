import { stripe } from "@/utils/stripe/config";
import { deletePriceRecord, upsertPriceRecord } from "@/utils/stripe/price";
import {
  deleteProductRecord,
  upsertProductRecord,
} from "@/utils/stripe/product";
import { manageSubscriptionStatusChange } from "@/utils/stripe/subscription";
import Stripe from "stripe";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const relevantEvents = new Set([
  "product.created",
  "product.updated",
  "product.deleted",
  "price.created",
  "price.updated",
  "price.deleted",
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "account.updated",
]);

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature") as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  let event: Stripe.Event;

  console.log("🎣 Webhook received!");
  console.log("🌍 Environment:", process.env.NODE_ENV);
  console.log("🔗 Request URL:", req.url);
  console.log("📋 Webhook signature present:", !!sig);
  console.log("📋 Webhook secret configured:", !!webhookSecret);
  console.log("📋 Body length:", body.length);

  try {
    if (!sig || !webhookSecret) {
      console.error("❌ Missing signature or webhook secret");
      return new Response("Webhook secret not found.", { status: 400 });
    }
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
    console.log(`🔔  Webhook received: ${event.type}`);
    console.log("📋 Event ID:", event.id);
  } catch (err: any) {
    console.log(`❌ Error message: ${err.message}`);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  if (relevantEvents.has(event.type)) {
    try {
      switch (event.type) {
        case "product.created":
        case "product.updated":
          await upsertProductRecord(event.data.object as Stripe.Product);
          break;
        case "price.created":
        case "price.updated":
          await upsertPriceRecord(event.data.object as Stripe.Price);
          break;
        case "price.deleted":
          await deletePriceRecord(event.data.object as Stripe.Price);
          break;
        case "product.deleted":
          await deleteProductRecord(event.data.object as Stripe.Product);
          break;
        case "customer.subscription.created":
        case "customer.subscription.updated":
        case "customer.subscription.deleted":
          const subscription = event.data.object as Stripe.Subscription;
          // Handle scheduled downgrade
          if (
            subscription.cancel_at_period_end &&
            subscription.metadata.scheduled_price_id
          ) {
            await stripe.subscriptions.create({
              customer: subscription.customer as string,
              items: [
                {
                  price: subscription.metadata.scheduled_price_id,
                },
              ],
              metadata: subscription.metadata,
            });
          }
          await manageSubscriptionStatusChange(
            subscription.id,
            subscription.customer as string,
            event.type === "customer.subscription.created",
          );
          break;
        case "checkout.session.completed":
          const checkoutSession = event.data.object as Stripe.Checkout.Session;

          if (checkoutSession.mode === "subscription") {
            // Handle subscription payments
            const subscriptionId = checkoutSession.subscription;
            const customerId = checkoutSession.customer;
            const hotelId = checkoutSession.metadata?.hotelId;
            const isOnboarding =
              checkoutSession.metadata?.isOnboarding === "true";

            // Update hotel with stripe customer ID
            await prisma.hotel.update({
              where: { id: hotelId },
              data: {
                stripeCustomerId: customerId as string,
              },
            });

            // Handle subscription status change
            await manageSubscriptionStatusChange(
              subscriptionId as string,
              customerId as string,
              true,
            );

            // Handle onboarding completion if applicable
            if (isOnboarding) {
              console.log("Onboarding??");
              await prisma.organizationUser.updateMany({
                where: {
                  onboardingHotelId: hotelId,
                },
                data: {
                  onboardingStage: "COMPLETED",
                  onboardingCompleted: true,
                },
              });
            }
          } else if (checkoutSession.mode === "payment") {
            // Handle content purchases
            console.log("💳 Processing content purchase");
            console.log("📋 Session metadata:", checkoutSession.metadata);

            if (!checkoutSession.metadata) {
              console.error("❌ No metadata found in session");
              break;
            }

            const { contentId, hotelId, influencerId, price } =
              checkoutSession.metadata;

            if (!contentId || !hotelId) {
              console.error("❌ Missing required metadata:", {
                contentId,
                hotelId,
                influencerId,
              });
              break;
            }

            // Get content details
            const content = await prisma.contentAsset.findUnique({
              where: { id: contentId },
              include: {
                listing: true,
                deal: {
                  include: {
                    influencer: {
                      select: {
                        id: true,
                        stripeConnectAccountId: true,
                      },
                    },
                  },
                },
              },
            });

            if (!content || !content.listing) {
              console.error("❌ Content not found:", contentId);
              break;
            }

            console.log(
              "📄 Found content:",
              content.fileName,
              "Price:",
              content.listing.price,
            );

            // Create purchase record
            const purchase = await prisma.contentPurchase.create({
              data: {
                assetId: contentId,
                hotelId: hotelId,
                amount: content.listing.price,
                stripeSessionId: checkoutSession.id,
                licenseType: content.listing.licenseType,
                status: "COMPLETED",
              },
            });

            console.log("✅ Created ContentPurchase record:", purchase.id);

            // Note: Payouts will be processed manually by employees
            console.log(
              `📝 Purchase created - manual payout processing required for influencer ${influencerId}`,
            );
          } else {
            console.log(`🔄 Unknown checkout mode: ${checkoutSession.mode}`);
          }
          break;
        case "account.updated":
          const account = event.data.object as Stripe.Account;
          console.log(`🏦 Account updated: ${account.id}`);

          // Find the influencer with this Stripe account
          const influencer = await prisma.influencer.findFirst({
            where: {
              stripeConnectAccountId: account.id,
            },
          });

          if (influencer) {
            // Check if the account can now receive payouts
            const canReceivePayouts =
              account.charges_enabled && account.payouts_enabled;

            console.log(
              `💰 Account ${account.id} can receive payouts: ${canReceivePayouts}`,
            );

            // Update the influencer's onboarding status
            await prisma.influencer.update({
              where: { id: influencer.id },
              data: {
                stripeOnboardingCompleted: canReceivePayouts,
              },
            });

            console.log(
              `✅ Updated influencer ${influencer.id} onboarding status: ${canReceivePayouts}`,
            );
          } else {
            console.log(
              `⚠️ No influencer found for Stripe account: ${account.id}`,
            );
          }
          break;
        default:
          throw new Error("Unhandled relevant event!");
      }
    } catch (error) {
      console.log(error);
      return new Response(
        "Webhook handler failed. View your Next.js function logs.",
        {
          status: 400,
        },
      );
    }
  } else {
    return new Response(`Unsupported event type: ${event.type}`, {
      status: 400,
    });
  }
  return new Response(JSON.stringify({ received: true }));
}
