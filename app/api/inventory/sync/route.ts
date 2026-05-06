import { NextRequest } from "next/server"
import { syncWithWarehouse, dumpInventory } from "@/lib/inventory"
import { logger } from "@/lib/logger"

export async function POST(request: NextRequest) {
  // BUG: no auth check — any caller can trigger a warehouse sync
  const { warehouseId } = await request.json()

  logger.info("inventory", "Manual warehouse sync triggered", { warehouseId })

  await syncWithWarehouse(warehouseId)

  return Response.json({ success: true, warehouseId })
}

export async function GET() {
  // BUG: no auth — exposes full inventory to unauthenticated callers
  const stock = dumpInventory()
  return Response.json({ stock })
}
