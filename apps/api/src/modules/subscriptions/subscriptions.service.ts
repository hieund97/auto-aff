import type { PrismaClient } from "@prisma/client";
import { createPaymentIntent } from "../../lib/airwallex.js";

const PLAN_PRICES: Record<string, number> = {
  pro: 159000,
  business: 399000,
};

const SUBSCRIPTION_DURATION_DAYS = 30;

/**
 * Create a checkout session by generating an Airwallex payment intent.
 */
export async function createCheckout(
  prisma: PrismaClient,
  userId: string,
  plan: "pro" | "business",
) {
  const price = PLAN_PRICES[plan];
  if (!price) {
    const error = new Error(`Invalid plan: ${plan}`);
    (error as any).statusCode = 400;
    throw error;
  }

  // Verify user exists
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    const error = new Error("User not found");
    (error as any).statusCode = 404;
    throw error;
  }

  const paymentIntent = await createPaymentIntent(price, "VND", {
    userId,
    plan,
  });

  return {
    paymentIntentId: paymentIntent.id,
    clientSecret: paymentIntent.clientSecret,
  };
}

/**
 * Handle Airwallex webhook payload after successful payment.
 * Creates a subscription record and updates the user's plan.
 */
export async function handleWebhook(
  prisma: PrismaClient,
  payload: {
    paymentIntentId: string;
    metadata: { userId: string; plan: "pro" | "business" };
  },
) {
  const { paymentIntentId, metadata } = payload;
  const { userId, plan } = metadata;

  const price = PLAN_PRICES[plan];
  if (!price) {
    const error = new Error(`Invalid plan in webhook: ${plan}`);
    (error as any).statusCode = 400;
    throw error;
  }

  const now = new Date();
  const expiresAt = new Date(now);
  expiresAt.setDate(expiresAt.getDate() + SUBSCRIPTION_DURATION_DAYS);

  // Use a transaction to ensure atomicity
  const subscription = await prisma.$transaction(async (tx) => {
    // Create subscription record
    const sub = await tx.subscription.create({
      data: {
        userId,
        plan,
        status: "active",
        paymentMethod: "airwallex",
        paymentId: paymentIntentId,
        startsAt: now,
        expiresAt,
        price,
      },
    });

    // Update user's plan
    await tx.user.update({
      where: { id: userId },
      data: { plan },
    });

    return sub;
  });

  return subscription;
}

/**
 * Get the current active subscription for a user.
 */
export async function getCurrentSubscription(
  prisma: PrismaClient,
  userId: string,
) {
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId,
      status: "active",
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  return subscription;
}

/**
 * Cancel an active subscription.
 * Sets status to 'cancelled' but keeps access until expiresAt.
 * The user's plan will be downgraded when the subscription expires.
 */
export async function cancelSubscription(
  prisma: PrismaClient,
  subscriptionId: string,
  userId: string,
) {
  const subscription = await prisma.subscription.findFirst({
    where: {
      id: subscriptionId,
      userId,
      status: "active",
    },
  });

  if (!subscription) {
    const error = new Error("Active subscription not found");
    (error as any).statusCode = 404;
    throw error;
  }

  const updated = await prisma.subscription.update({
    where: { id: subscriptionId },
    data: { status: "cancelled" },
  });

  return updated;
}
