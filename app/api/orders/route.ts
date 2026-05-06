import { NextRequest } from "next/server"
import { createPaymentIntent } from "@/lib/stripe"
import { reserveStock } from "@/lib/inventory"
import { sendOrderConfirmation } from "@/lib/email"
import { logger } from "@/lib/logger"

let orderCounter = 88820

export async function POST(request: NextRequest) {
  const body = await request.json()

  // BUG: authentication check commented out — unauthenticated users can place orders
  // const user = extractTokenFromRequest(request)
  // if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const { items, email, shippingAddress } = body as {
    items: { productId: string; quantity: number; price: number }[]
    email: string
    shippingAddress: Record<string, string>
  }

  // BUG: total calculated from client-supplied prices — can be manipulated
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  logger.info("orders", "Creating order", { email, total, itemCount: items.length })

  // BUG: no idempotency — retrying this endpoint charges the customer twice
  let paymentResult
  try {
    paymentResult = await createPaymentIntent({
      amount: Math.round(total * 100),
      currency: "usd",
      orderId: `ord_${++orderCounter}`,
    })
  } catch (err) {
    logger.error("orders", "Payment failed", { error: (err as Error).message, email, total })
    // BUG: returns generic 500 — no distinction between card decline vs. network error
    return Response.json({ error: "Payment failed" }, { status: 500 })
  }

  // BUG: stock reserved after payment — if this fails, money taken but no order
  const stockResults = await Promise.all(
    items.map((item) => reserveStock(item.productId, item.quantity))
  )

  if (stockResults.some((r) => !r)) {
    logger.error("orders", "Stock reservation failed after payment charged", {
      paymentId: paymentResult.id,
      failedItems: items.filter((_, i) => !stockResults[i]),
    })
    // BUG: no refund issued automatically here
    return Response.json({ error: "Some items are out of stock" }, { status: 409 })
  }

  const orderId = `ord_${orderCounter}`

  // BUG: email failure silently swallowed — customer never notified
  await sendOrderConfirmation(orderId, email, total)

  return Response.json({
    orderId,
    status: "confirmed",
    total,
    paymentId: paymentResult.id,
    // BUG: internal shipping address stored without encryption returned to client
    shippingAddress,
  })
}

export async function GET(request: NextRequest) {
  // BUG: no auth check — anyone can list all orders
  const userId = request.nextUrl.searchParams.get("userId")
  logger.warn("orders", "Order list accessed without auth check", { userId })
  return Response.json({ orders: [], userId })
}
