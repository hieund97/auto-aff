import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { verifyWebhook } from "../../lib/airwallex.js";
import * as subscriptionsService from "./subscriptions.service.js";

const checkoutBodySchema = z.object({
  plan: z.enum(["pro", "business"]),
});

const webhookBodySchema = z.object({
  paymentIntentId: z.string(),
  metadata: z.object({
    userId: z.string(),
    plan: z.enum(["pro", "business"]),
  }),
});

export default async function subscriptionsRoutes(fastify: FastifyInstance) {
  // POST /api/subscriptions/checkout — auth required
  fastify.post(
    "/api/subscriptions/checkout",
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const body = checkoutBodySchema.parse(request.body);
      const result = await subscriptionsService.createCheckout(
        fastify.prisma,
        request.user.id,
        body.plan,
      );
      return reply.code(200).send(result);
    },
  );

  // POST /api/subscriptions/webhook — NO auth (Airwallex calls this)
  fastify.post("/api/subscriptions/webhook", async (request, reply) => {
    const rawBody =
      typeof request.body === "string"
        ? request.body
        : JSON.stringify(request.body);

    const signature = request.headers["x-webhook-signature"] as
      | string
      | undefined;

    const webhookSecret = process.env.AIRWALLEX_WEBHOOK_SECRET;

    // Verify webhook signature if secret is configured
    if (webhookSecret && signature) {
      const isValid = verifyWebhook(rawBody, signature, webhookSecret);
      if (!isValid) {
        return reply.code(401).send({ error: "Invalid webhook signature" });
      }
    }

    const body = webhookBodySchema.parse(request.body);
    const subscription = await subscriptionsService.handleWebhook(
      fastify.prisma,
      body,
    );

    return reply.code(200).send({ received: true, subscriptionId: subscription.id });
  });

  // GET /api/subscriptions/current — auth required
  fastify.get(
    "/api/subscriptions/current",
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const subscription = await subscriptionsService.getCurrentSubscription(
        fastify.prisma,
        request.user.id,
      );

      if (!subscription) {
        return reply.code(200).send({ subscription: null });
      }

      return reply.code(200).send({ subscription });
    },
  );

  // POST /api/subscriptions/cancel — auth required
  fastify.post(
    "/api/subscriptions/cancel",
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const currentSub = await subscriptionsService.getCurrentSubscription(
        fastify.prisma,
        request.user.id,
      );

      if (!currentSub) {
        return reply.code(404).send({ error: "No active subscription found" });
      }

      const cancelled = await subscriptionsService.cancelSubscription(
        fastify.prisma,
        currentSub.id,
        request.user.id,
      );

      return reply.code(200).send({ subscription: cancelled });
    },
  );
}
