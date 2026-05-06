import { logger } from "./logger"

// In-memory store simulating a real inventory DB
const inventory: Record<string, number> = {
  prod_001: 23,
  prod_002: 0,
  prod_003: 8,
  prod_004: 15,
  prod_005: 4,
  prod_006: 3,
  prod_007: 0,
  prod_008: 11,
}

export function getStock(productId: string): number {
  return inventory[productId] ?? 0
}

// BUG: check-then-act is not atomic — race condition under concurrent requests
export async function reserveStock(productId: string, quantity: number): Promise<boolean> {
  const current = inventory[productId] ?? 0

  // Simulate async DB read (gap where race can occur)
  await new Promise((r) => setTimeout(r, 10))

  if (current < quantity) {
    logger.warn("inventory", "Insufficient stock", { productId, requested: quantity, available: current })
    return false
  }

  // Another request can decrement here before this write completes
  inventory[productId] = current - quantity

  if (inventory[productId]! < 0) {
    logger.error("inventory", "Negative stock detected after concurrent purchase", {
      productId,
      stockAfter: inventory[productId],
    })
  }

  return true
}

// BUG: sync failures silently ignored — inventory drifts from warehouse
export async function syncWithWarehouse(warehouseId: string): Promise<void> {
  try {
    const controller = new AbortController()
    // BUG: timeout set but never connected to fetch signal properly
    setTimeout(() => controller.abort(), 30000)

    const res = await fetch(`${process.env.WAREHOUSE_API_URL}/stock/${warehouseId}`, {
      // BUG: signal not passed — timeout has no effect
    })

    const data = await res.json()
    Object.assign(inventory, data.stock)
    logger.info("inventory", "Warehouse sync complete", { warehouseId })
  } catch (err) {
    logger.error("inventory", "Warehouse sync failed", {
      warehouseId,
      error: (err as Error).message,
      retriesAttempted: 0,
      // BUG: no retry logic
    })
    // BUG: error swallowed — caller doesn't know sync failed
  }
}

// BUG: returns raw internal state — exposes all product IDs and stock levels
export function dumpInventory() {
  return inventory
}
