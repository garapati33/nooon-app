import { prisma } from "../db/db";
import { stripe } from "./config";

export const createOrRetrieveCustomer = async ({
  email,
  uuid,
}: {
  email: string;
  uuid: string;
}) => {
  try {
    // Find the hotel associated with the user's membership
    const hotel = await prisma.hotel.findFirst({
      where: {
        memberships: {
          some: {
            userId: uuid,
          },
        },
      },
    });

    if (!hotel) {
      throw new Error("Hotel not found for the provided user ID.");
    }

    let stripeCustomerId: string | undefined;

    // Check if the hotel already has a Stripe customer ID
    if (hotel?.stripeCustomerId) {
      try {
        const existingStripeCustomer = await stripe.customers.retrieve(
          hotel.stripeCustomerId,
        );
        stripeCustomerId = existingStripeCustomer.id;
      } catch (stripeError) {
        // Handle Stripe API errors
        console.error(
          `Failed to retrieve existing Stripe customer for hotel ID: ${hotel.id}`,
          stripeError,
        );
        throw new Error(
          "Failed to retrieve existing Stripe customer. Please try again.",
        );
      }
    }

    // If still no Stripe customer ID, create a new customer in Stripe
    if (!stripeCustomerId) {
      try {
        stripeCustomerId = await createCustomerInStripe(uuid, email);
        if (!stripeCustomerId) {
          throw new Error("Stripe customer creation failed.");
        }
      } catch (stripeCreationError) {
        console.error(
          `Failed to create a new Stripe customer for user ID: ${uuid}`,
          stripeCreationError,
        );
        throw new Error(
          "Failed to create a new Stripe customer. Please try again.",
        );
      }
    }

    // Update the hotel's Stripe customer ID in the database
    try {
      await prisma.hotel.update({
        where: {
          id: hotel.id,
        },
        data: {
          stripeCustomerId,
        },
      });
    } catch (prismaError) {
      console.error(
        `Failed to update Stripe customer ID for hotel ID: ${hotel.id}`,
        prismaError,
      );
      throw new Error(
        "Failed to update the hotel record with Stripe customer ID. Please try again.",
      );
    }

    return stripeCustomerId;
  } catch (error: any) {
    console.error("Error in createOrRetrieveCustomer:", error);
    throw new Error(error?.message || "An unexpected error occurred.");
  }
};

const createCustomerInStripe = async (uuid: string, email: string) => {
  const customerData = { metadata: { supabaseUUID: uuid }, email: email };
  const newCustomer = await stripe.customers.create(customerData);
  if (!newCustomer) throw new Error("Stripe customer creation failed.");

  return newCustomer.id;
};
