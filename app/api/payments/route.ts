import { NextRequest } from "next/server"
import { createPaymentIntent } from "@/lib/stripe"
import { logger } from "@/lib/logger"

export async function POST(request: NextRequest) {
  const body = await request.json()

  // BUG: full request body logged — includes card holder name, billing address
  logger.debug("payments", "Payment request received", body)

  const { amount, currency = "usd", orderId } = body as {
    amount: number
    currency: string
    orderId: string
  }

  // BUG: no input validation — negative amounts accepted
  if (!amount || !orderId) {
    return Response.json({ error: "amount and orderId required" }, { status: 400 })
  }

  try {
    const result = await createPaymentIntent({ amount, currency, orderId })
    return Response.json(result)
  } catch (err) {
    // BUG: no granular error handling — card_declined looks same as server error to client
    return Response.json(
      { error: "Payment processing failed", detail: (err as Error).message },
      { status: 500 }
    )
  }
}
