import Stripe from "stripe";
import { TRIAL_PERIOD_DAYS } from "./constants";
import { Price, prisma } from "../db/db";

export const upsertPriceRecord = async (
  price: Stripe.Price,
  retryCount = 0,
  maxRetries = 3,
) => {
  const priceData = {
    id: price.id,
    active: price.active,
    currency: price.currency,
    type: price.type,
    unitAmount: price.unit_amount ?? null,
    interval: price.recurring?.interval ?? null,
    intervalCount: price.recurring?.interval_count ?? null,
    trialPeriodDays: price.recurring?.trial_period_days ?? TRIAL_PERIOD_DAYS,
  };

  try {
    await prisma.price.upsert({
      where: { id: price.id },
      update: {
        ...priceData,

        product: {
          connect: { id: price.product as string },
        },
      },
      create: {
        ...priceData,
        product: {
          connect: { id: price.product as string },
        },
      },
    });
  } catch (error: any) {
    if (
      error.message?.includes("foreign key constraint") &&
      retryCount < maxRetries
    ) {
      console.log(`Retry attempt ${retryCount + 1} for price ID: ${price.id}`);
      await new Promise((resolve) => setTimeout(resolve, 2000)); // Wait for 2 seconds before retry
      await upsertPriceRecord(price, retryCount + 1, maxRetries);
    } else if (retryCount >= maxRetries) {
      throw new Error(
        `Price insert/update failed after ${maxRetries} retries: ${error.message}`,
      );
    } else {
      throw new Error(`Price insert/update failed: ${error.message}`);
    }
  }
};

export const deletePriceRecord = async (price: Stripe.Price) => {
  try {
    await prisma.price.delete({
      where: {
        id: price.id,
      },
    });
    console.log(`Price deleted: ${price.id}`);
  } catch (error: any) {
    throw new Error(`Price deletion failed: ${error.message}`);
  }
};
