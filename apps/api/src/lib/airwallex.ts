/**
 * Airwallex payment client.
 *
 * For MVP this is a stub implementation that returns mock payment intents.
 * Real Airwallex integration requires API keys and merchant account setup.
 * Webhook signature verification is implemented with real HMAC-SHA256 logic.
 */

import { createHmac, randomUUID } from "node:crypto";

export interface PaymentIntent {
  id: string;
  clientSecret: string;
  status: "requires_payment_method" | "succeeded" | "failed" | "cancelled";
}

/**
 * Create an Airwallex payment intent.
 *
 * Stub: returns a mock paymentIntentId and clientSecret.
 * Real implementation will call:
 *   POST https://api.airwallex.com/api/v1/pa/payment_intents/create
 */
export async function createPaymentIntent(
  amount: number,
  currency: string,
  metadata: Record<string, string>,
): Promise<PaymentIntent> {
  // Stub: simulate Airwallex API response
  const id = `int_${randomUUID().replace(/-/g, "")}`;
  const clientSecret = `${id}_secret_${randomUUID().replace(/-/g, "")}`;

  // In production, this would be:
  // const response = await fetch('https://api.airwallex.com/api/v1/pa/payment_intents/create', {
  //   method: 'POST',
  //   headers: {
  //     'Authorization': `Bearer ${AIRWALLEX_API_KEY}`,
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({
  //     amount,
  //     currency,
  //     metadata,
  //     request_id: randomUUID(),
  //     merchant_order_id: randomUUID(),
  //   }),
  // });

  void amount;
  void currency;
  void metadata;

  return {
    id,
    clientSecret,
    status: "requires_payment_method",
  };
}

/**
 * Verify Airwallex webhook signature using HMAC-SHA256.
 *
 * Airwallex signs webhooks with HMAC-SHA256 using the webhook secret.
 * The signature is computed over the raw request body.
 */
export function verifyWebhook(
  payload: string,
  signature: string,
  secret: string,
): boolean {
  const expectedSignature = createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  // Constant-time comparison to prevent timing attacks
  if (signature.length !== expectedSignature.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < signature.length; i++) {
    result |= signature.charCodeAt(i) ^ expectedSignature.charCodeAt(i);
  }

  return result === 0;
}
