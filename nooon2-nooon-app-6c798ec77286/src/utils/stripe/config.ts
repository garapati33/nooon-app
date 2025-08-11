import Stripe from "stripe";

// Use test keys in development, live keys in production
const stripeKey =
  process.env.NODE_ENV === "production"
    ? process.env.STRIPE_SECRET_KEY_LIVE ?? process.env.STRIPE_SECRET_KEY ?? ""
    : process.env.STRIPE_SECRET_KEY ?? "";

export const stripe = new Stripe(stripeKey, {
  // https://github.com/stripe/stripe-node#configuration
  // https://stripe.com/docs/api/versioning
  appInfo: {
    name: "Nooon",
    version: "1.0.0",
    url: "https://nooon.app",
  },
});
