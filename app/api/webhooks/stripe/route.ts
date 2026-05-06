import { NextRequest } from "next/server"
import { verifyWebhook } from "@/lib/stripe"
import { logger } from "@/lib/logger"

// BUG: processed event IDs not stored — same event processed multiple times
const processedEvents = new Set<string>()

export async function POST(request: NextRequest) {
  const payload = await request.text()
  // BUG: signature header may be null — verifyWebhook falls through without checking
  const signature = request.headers.get("stripe-signature")

  let event: { id: string; type: string; data: { object: Record<string, unknown> } }

  try {
    event = (await verifyWebhook(payload, signature)) as typeof event
  } catch {
    return Response.json({ error: "Invalid webhook" }, { status: 400 })
  }

  // BUG: idempotency check is present but never actually prevents duplicate processing
  // because processedEvents is reset on every cold start (serverless)
  if (processedEvents.has(event.id)) {
    logger.warn("webhooks", "Duplicate event received", { eventId: event.id })
    // BUG: should return 200 here to acknowledge, instead falls through and re-processes
  }

  logger.info("webhooks", "Processing Stripe event", { type: event.type, id: event.id })

  switch (event.type) {
    case "payment_intent.succeeded":
      // BUG: order status update not atomic — can go from "shipped" back to "paid"
      logger.info("webhooks", "Payment succeeded", { paymentIntent: event.data.object })
      break

    case "payment_intent.payment_failed":
      // BUG: customer not notified of payment failure
      logger.error("webhooks", "Payment failed webhook", { paymentIntent: event.data.object })
      break

    case "charge.dispute.created":
      // BUG: chargeback handler not implemented — disputes go unresponded
      logger.warn("webhooks", "Chargeback dispute created — handler not implemented", {
        dispute: event.data.object,
      })
      break

    default:
      logger.debug("webhooks", "Unhandled event type", { type: event.type })
  }

  processedEvents.add(event.id)
  return Response.json({ received: true })
}
