import Stripe from "stripe";

export const STRIPE_API_VERSION: Stripe.LatestApiVersion = "2024-06-20";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: STRIPE_API_VERSION,
});
