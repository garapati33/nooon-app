import { prisma } from "../db/db";
import { stripe } from "./config";

export const manageSubscriptionStatusChange = async (
  subscriptionId: string,
  customerId: string,
  createAction = false,
) => {
  const hotel = await prisma.hotel.findFirst({
    where: {
      stripeCustomerId: customerId,
    },
  });

  if (!hotel) throw new Error(`Hotel not found for customer ID: ${customerId}`);

  const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
    expand: ["default_payment_method"],
  });
  // Upsert the latest status of the subscription object.
  const subscriptionData = {
    id: subscription.id,
    hotelId: hotel.id,
    metadata: subscription.metadata,
    status: subscription.status,
    priceId: subscription.items.data[0].price.id,
    quantity: subscription.items.data[0].quantity || 1,
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    cancelAt: subscription.cancel_at
      ? new Date(subscription.cancel_at * 1000)
      : null,
    canceledAt: subscription.canceled_at
      ? new Date(subscription.canceled_at * 1000)
      : null,
    currentPeriodStart: new Date(subscription.current_period_start * 1000),
    currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    created: new Date(subscription.created * 1000),
    endedAt: subscription.ended_at
      ? new Date(subscription.ended_at * 1000)
      : null,
    trialStart: subscription.trial_start
      ? new Date(subscription.trial_start * 1000)
      : null,
    trialEnd: subscription.trial_end
      ? new Date(subscription.trial_end * 1000)
      : null,
  };

  // Upsert the subscription
  await prisma.subscription.upsert({
    where: { id: subscription.id },
    create: { ...subscriptionData },
    update: subscriptionData,
  });

  // Set customPlan to false when a subscription is selected
  await prisma.hotel.update({
    where: { id: hotel.id },
    data: {
      customPlan: false,
    },
  });
};

export async function getUserSubscription(hotelId: string) {
  try {
    const subscription = await prisma.subscription.findFirst({
      where: {
        hotelId: hotelId,
        status: {
          in: ["active", "trialing"],
        },
      },
      include: {
        price: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                metadata: true,
                active: true,
                description: true,
              },
            },
          },
        },
        Hotel: {
          select: {
            id: true,
            name: true,
            customPlan: true,
            customCampaignLimit: true,
            customRoomLimit: true,
            customBenefitLimit: true,
          },
        },
      },
      orderBy: {
        created: "desc",
      },
    });

    return subscription;
  } catch (error) {
    console.error("Error fetching subscription:", error);
    throw error;
  }
}
