import type { Request, Response } from "express";
import { Router } from "express";
import type Stripe from "stripe";

import { prisma } from "../db";
import { AppError } from "../middleware/errorHandler";
import { stripe } from "../services/stripe";

const router: Router = Router();

router.post("/stripe", async (req: Request, res: Response, next) => {
  try {
    const signature = req.headers["stripe-signature"];

    if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
      throw new AppError(
        "MISSING_SIGNATURE",
        400,
        "Missing Stripe webhook signature"
      );
    }

    const event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      await handleCheckoutCompleted(session);
    }

    if (event.type === "charge.refunded") {
      const charge = event.data.object as Stripe.Charge;
      await handleChargeRefunded(charge);
    }

    res.json({ success: true, received: true });
  } catch (error) {
    next(error);
  }
});

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const bookingId = session.metadata?.bookingId;

  if (!bookingId) {
    return;
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: "CONFIRMED",
      paidAt: new Date(),
      stripePaymentIntentId:
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : null,
    },
  });
}

async function handleChargeRefunded(charge: Stripe.Charge) {
  const paymentIntentId =
    typeof charge.payment_intent === "string" ? charge.payment_intent : null;

  if (!paymentIntentId || !charge.refunded) {
    return;
  }

  await prisma.booking.updateMany({
    where: {
      stripePaymentIntentId: paymentIntentId,
    },
    data: {
      status: "CANCELLED",
    },
  });
}

export default router;
