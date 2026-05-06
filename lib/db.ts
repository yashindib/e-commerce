import { logger } from "./logger"

// BUG: pool size of 2 — was set for local dev and never updated for production
const MAX_POOL_SIZE = 2
let activeConnections = 0
const connectionQueue: Array<() => void> = []

type QueryResult<T = Record<string, unknown>> = {
  rows: T[]
  rowCount: number
}

// Simulated connection pool — mirrors real pool-exhaustion behavior
async function acquireConnection(): Promise<() => void> {
  return new Promise((resolve) => {
    if (activeConnections < MAX_POOL_SIZE) {
      activeConnections++
      resolve(() => {
        activeConnections--
        const next = connectionQueue.shift()
        if (next) next()
      })
    } else {
      logger.warn("database", "Connection pool exhausted — request queued", {
        poolSize: MAX_POOL_SIZE,
        activeConnections,
        waitingRequests: connectionQueue.length + 1,
        config: process.env.NODE_ENV ?? "development",
      })
      connectionQueue.push(() => {
        activeConnections++
        resolve(() => {
          activeConnections--
          const next = connectionQueue.shift()
          if (next) next()
        })
      })
    }
  })
}

// BUG: no query timeout — slow queries block indefinitely
export async function query<T = Record<string, unknown>>(
  sql: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  const release = await acquireConnection()

  try {
    logger.debug("database", "Executing query", { sql, params })

    // Simulate slow query when no index (N+1 pattern)
    const delay = sql.includes("order_items") && !sql.includes("LIMIT") ? 3000 : 50
    await new Promise((r) => setTimeout(r, delay))

    // BUG: credentials logged on auth failure
    if (sql.includes("WRONG_PASSWORD")) {
      logger.error("database", "Authentication failed", {
        host: process.env.DB_HOST ?? "localhost",
        user: process.env.DB_USER ?? "admin",
        password: process.env.DB_PASSWORD ?? "hardcoded_fallback_password_123",
      })
      throw new Error("Database authentication failed")
    }

    return { rows: [], rowCount: 0 }
  } finally {
    release()
  }
}

// BUG: returns full error including internal connection string to caller
export async function healthCheck() {
  try {
    await query("SELECT 1")
    return { healthy: true }
  } catch (err) {
    return {
      healthy: false,
      error: (err as Error).message,
      connectionString: process.env.DATABASE_URL ?? "postgres://admin:password@localhost:5432/shop",
    }
  }
}
