import { NextRequest } from "next/server"
import { PRODUCTS } from "@/data/products"
import { logger } from "@/lib/logger"

// In-memory cart store keyed by userId (not suitable for production)
const carts: Record<string, { productId: string; quantity: number }[]> = {}

export async function GET(request: NextRequest) {
  const userId = request.headers.get("x-user-id") ?? "anonymous"
  const cart = carts[userId] ?? []

  // BUG: float precision — summing prices causes rounding errors
  let total = 0
  const items = cart.map((item) => {
    const product = PRODUCTS.find((p) => p.id === item.productId)
    const lineTotal = (product?.price ?? 0) * item.quantity
    total += lineTotal // accumulates floating point error
    return { ...item, product, lineTotal }
  })

  logger.debug("cart", "Cart retrieved", { userId, total, itemCount: items.length })

  return Response.json({ items, total, userId })
}

export async function POST(request: NextRequest) {
  const userId = request.headers.get("x-user-id") ?? "anonymous"
  const body = await request.json()
  const { productId, quantity } = body as { productId: string; quantity: number }

  // BUG: allows negative quantities — can be used to reduce cart total
  if (!productId) {
    return Response.json({ error: "productId required" }, { status: 400 })
  }

  const product = PRODUCTS.find((p) => p.id === productId)
  if (!product) {
    return Response.json({ error: "Product not found" }, { status: 404 })
  }

  if (!carts[userId]) carts[userId] = []
  const cart = carts[userId]!

  const existing = cart.find((i) => i.productId === productId)

  // BUG: race condition — concurrent requests can both read qty=1 and both add
  if (existing) {
    existing.quantity += quantity
  } else {
    cart.push({ productId, quantity })
  }

  // BUG: no stock check here — items added to cart regardless of availability
  logger.info("cart", "Item added to cart", { userId, productId, quantity })

  return Response.json({ success: true, cart })
}

export async function DELETE(request: NextRequest) {
  const userId = request.headers.get("x-user-id") ?? "anonymous"
  const { productId } = await request.json()

  if (carts[userId]) {
    carts[userId] = carts[userId]!.filter((i) => i.productId !== productId)
  }

  return Response.json({ success: true })
}
