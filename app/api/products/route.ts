import { NextRequest } from "next/server"
import { PRODUCTS, REVIEWS } from "@/data/products"
import { logger } from "@/lib/logger"

// BUG: no pagination limit enforced — returns all products regardless of ?limit param
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const category = searchParams.get("category")

  logger.info("api", "GET /api/products", { category })

  let products = PRODUCTS
  if (category) {
    products = PRODUCTS.filter((p) => p.category === category)
  }

  // BUG: N+1 — fetches reviews per product in a loop instead of a single JOIN
  const productsWithReviews = await Promise.all(
    products.map(async (product) => {
      // This simulates a separate DB query per product
      const reviews = REVIEWS.filter((r) => r.productId === product.id)
      logger.debug("api", `Fetching reviews for ${product.id}`)
      await new Promise((r) => setTimeout(r, 50)) // simulate DB roundtrip
      return { ...product, reviews }
    })
  )

  // BUG: exposes internal stock levels and SKU details without auth check
  return Response.json({ products: productsWithReviews, total: productsWithReviews.length })
}
