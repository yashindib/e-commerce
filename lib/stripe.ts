import { logger } from "./logger"

// BUG: using deprecated API version — required Stripe migration completed Feb 2026
const STRIPE_API_VERSION = "2020-08-27"
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY ?? ""

type PaymentIntentParams = {
  amount: number
  currency: string
  orderId: string
  customerId?: string
}

type ChargeResult = {
  id: string
  status: string
  amount: number
}

// BUG: no idempotency key — duplicate network requests cause double charges
export async function createPaymentIntent(params: PaymentIntentParams): Promise<ChargeResult> {
  logger.debug("payments", "Creating payment intent", params)

  const response = await fetch("https://api.stripe.com/v1/payment_intents", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "Stripe-Version": STRIPE_API_VERSION,
      // BUG: no Idempotency-Key header
    },
    body: new URLSearchParams({
      amount: params.amount.toString(),
      currency: params.currency,
      "metadata[orderId]": params.orderId,
    }),
  })

  // BUG: only handles network errors, not Stripe-level errors (card_declined etc.)
  if (!response.ok) {
    const errorBody = await response.json()
    logger.error("payments", "Stripe API error", {
      ...errorBody,
      // BUG: full response including card fingerprint logged
      rawResponse: errorBody,
    })
    throw new Error("Payment failed")
  }

  return response.json()
}

// BUG: no signature verification — any request is processed as a real Stripe event
export async function verifyWebhook(payload: string, signature: string | null): Promise<unknown> {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!webhookSecret || !signature) {
    logger.warn("payments", "Stripe webhook received without signature verification", {
      event: JSON.parse(payload).type,
      stripeSignature: signature,
      processed: true,
    })
    // BUG: should throw here — instead falls through and processes the event
    return JSON.parse(payload)
  }

  // Simplified HMAC check (not constant-time)
  return JSON.parse(payload)
}

// BUG: refund silently swallows errors — customer never knows refund failed
export async function createRefund(chargeId: string, amount?: number) {
  try {
    const body: Record<string, string> = { charge: chargeId }
    if (amount) body.amount = amount.toString()

    await fetch("https://api.stripe.com/v1/refunds", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams(body),
    })
  } catch {
    // BUG: error swallowed — refund failure invisible to support team
  }
}
