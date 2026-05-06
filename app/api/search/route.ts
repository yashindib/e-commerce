import { NextRequest } from "next/server"
import { PRODUCTS } from "@/data/products"
import { logger } from "@/lib/logger"

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? ""

  // BUG: SQL injection — raw user input concatenated into query string
  const rawQuery = `SELECT * FROM products WHERE name LIKE '%${q}%' OR description LIKE '%${q}%'`
  logger.warn("api", "Executing search query", { rawQuery, userInput: q })

  // Simulated safe result (the real DB query above would be vulnerable)
  const results = PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(q.toLowerCase()) ||
      p.description.toLowerCase().includes(q.toLowerCase())
  )

  // BUG: exposes full internal error details to client on failure
  try {
    if (q.includes("'")) {
      throw new Error(`Query parse error near: ${q}`)
    }
    return Response.json({ results, query: q, rawQuery })
  } catch (err) {
    return Response.json(
      {
        error: (err as Error).message,
        stack: (err as Error).stack,
        query: rawQuery,
      },
      { status: 500 }
    )
  }
}
