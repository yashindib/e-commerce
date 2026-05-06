export type LogLevel = "error" | "warn" | "info" | "debug"

export type LogEntry = {
  id: string
  timestamp: string
  level: LogLevel
  service: string
  message: string
  meta?: Record<string, unknown>
  userId?: string
  traceId?: string
  resolved: boolean
}

// Seeded realistic error log entries for the e-commerce store
export const SEED_LOGS: LogEntry[] = [
  // Payment errors
  {
    id: "log_001",
    timestamp: "2026-05-06T02:14:32.441Z",
    level: "error",
    service: "payments",
    message: "Stripe PaymentIntent creation failed",
    meta: {
      error: "Your card has insufficient funds.",
      code: "card_declined",
      decline_code: "insufficient_funds",
      amount: 29999,
      currency: "usd",
      orderId: "ord_88821",
      // BUG: full card last4 and fingerprint logged — PCI violation
      card_last4: "4242",
      card_fingerprint: "mToisGZ27VXQZZ79",
    },
    userId: "user_102",
    traceId: "trc_a1b2c3",
    resolved: false,
  },
  {
    id: "log_002",
    timestamp: "2026-05-06T02:31:15.112Z",
    level: "error",
    service: "payments",
    message: "Duplicate charge detected — idempotency key missing",
    meta: {
      orderId: "ord_88822",
      chargedTwice: true,
      amount: 8999,
      firstCharge: "ch_3abc123",
      secondCharge: "ch_3def456",
      // BUG: no idempotency key was passed to Stripe
      idempotencyKey: null,
    },
    userId: "user_209",
    traceId: "trc_d4e5f6",
    resolved: false,
  },
  {
    id: "log_003",
    timestamp: "2026-05-06T03:02:55.889Z",
    level: "warn",
    service: "payments",
    message: "Stripe webhook received without signature verification",
    meta: {
      event: "payment_intent.succeeded",
      // BUG: STRIPE_WEBHOOK_SECRET not set, verification skipped
      stripeSignature: null,
      processed: true,
    },
    traceId: "trc_g7h8i9",
    resolved: false,
  },
  {
    id: "log_004",
    timestamp: "2026-05-06T03:45:02.003Z",
    level: "error",
    service: "payments",
    message: "Payment API using deprecated Stripe API version",
    meta: {
      currentVersion: "2020-08-27",
      requiredVersion: "2024-06-20",
      deprecationDate: "2026-02-01",
    },
    resolved: false,
  },

  // Inventory errors
  {
    id: "log_005",
    timestamp: "2026-05-06T04:10:11.772Z",
    level: "error",
    service: "inventory",
    message: "Negative stock detected after concurrent purchase",
    meta: {
      productId: "prod_006",
      productName: "Running Shoes Pro",
      stockBefore: 1,
      stockAfter: -2,
      // BUG: race condition — two users purchased last item simultaneously
      concurrentOrders: ["ord_88830", "ord_88831"],
    },
    traceId: "trc_j1k2l3",
    resolved: false,
  },
  {
    id: "log_006",
    timestamp: "2026-05-06T04:22:44.391Z",
    level: "warn",
    service: "inventory",
    message: "Inventory sync failed — external warehouse API timeout",
    meta: {
      warehouse: "WH-EAST-01",
      timeoutMs: 30000,
      retriesAttempted: 0,
      // BUG: no retry logic implemented
      lastSuccessfulSync: "2026-05-05T16:00:00Z",
    },
    resolved: false,
  },
  {
    id: "log_007",
    timestamp: "2026-05-06T04:55:30.215Z",
    level: "error",
    service: "inventory",
    message: "Oversell: product sold while out of stock",
    meta: {
      productId: "prod_002",
      productName: "Organic Cotton T-Shirt",
      stockAtOrderTime: 0,
      orderId: "ord_88835",
      // BUG: stock check and order creation not atomic
      atomicTransaction: false,
    },
    userId: "user_301",
    resolved: false,
  },

  // Database errors
  {
    id: "log_008",
    timestamp: "2026-05-06T05:11:09.882Z",
    level: "error",
    service: "database",
    message: "Connection pool exhausted",
    meta: {
      poolSize: 2,
      activeConnections: 2,
      waitingRequests: 17,
      // BUG: MAX_POOL_SIZE set to 2 in dev config committed to production
      config: "development",
    },
    traceId: "trc_m4n5o6",
    resolved: false,
  },
  {
    id: "log_009",
    timestamp: "2026-05-06T05:14:33.101Z",
    level: "error",
    service: "database",
    message: "Query timeout after 30000ms",
    meta: {
      query: "SELECT * FROM orders JOIN order_items ON ...",
      // BUG: no index on order_items.product_id
      missingIndex: "order_items.product_id",
      rowsScanned: 847291,
    },
    resolved: false,
  },
  {
    id: "log_010",
    timestamp: "2026-05-06T05:31:44.567Z",
    level: "error",
    service: "database",
    message: "Potential SQL injection detected in search query",
    meta: {
      // BUG: raw string concatenation in search route
      rawQuery: "SELECT * FROM products WHERE name LIKE '%; DROP TABLE products;--'",
      userInput: "'; DROP TABLE products;--",
      endpoint: "/api/search",
    },
    userId: "user_unknown",
    resolved: false,
  },

  // Authentication errors
  {
    id: "log_011",
    timestamp: "2026-05-06T06:02:18.334Z",
    level: "warn",
    service: "auth",
    message: "JWT verified with 1-second clock skew — token actually expired",
    meta: {
      // BUG: expiry check uses >= instead of > allowing expired tokens
      tokenExpiry: "2026-05-06T05:59:59Z",
      requestTime: "2026-05-06T06:00:01Z",
      skewAllowedMs: 60000,
    },
    userId: "user_445",
    resolved: false,
  },
  {
    id: "log_012",
    timestamp: "2026-05-06T06:08:44.993Z",
    level: "error",
    service: "auth",
    message: "Checkout accessed without authentication",
    meta: {
      endpoint: "/api/orders",
      method: "POST",
      // BUG: auth middleware guard commented out in orders route
      authHeader: null,
      orderValue: 34999,
    },
    resolved: false,
  },
  {
    id: "log_013",
    timestamp: "2026-05-06T06:22:05.778Z",
    level: "warn",
    service: "auth",
    message: "Password comparison using non-timing-safe equality",
    meta: {
      // BUG: using === instead of crypto.timingSafeEqual
      comparisonMethod: "string equality",
      vulnerability: "timing attack possible",
    },
    resolved: false,
  },

  // Cart & pricing errors
  {
    id: "log_014",
    timestamp: "2026-05-06T07:14:22.101Z",
    level: "error",
    service: "cart",
    message: "Cart total precision error — customer overcharged by $0.01",
    meta: {
      // BUG: floating point arithmetic: 29.99 + 34.99 + 49.99 = 114.97000000000001
      calculatedTotal: 114.97000000000001,
      expectedTotal: 114.97,
      chargedAmount: 114.98,
      items: [
        { id: "prod_002", price: 29.99 },
        { id: "prod_003", price: 34.99 },
        { id: "prod_005", price: 49.99 },
      ],
    },
    userId: "user_512",
    resolved: false,
  },
  {
    id: "log_015",
    timestamp: "2026-05-06T07:45:33.654Z",
    level: "warn",
    service: "cart",
    message: "Discount code applied but cart total not recalculated",
    meta: {
      discountCode: "SAVE20",
      discountPct: 20,
      originalTotal: 299.99,
      // BUG: discount applied client-side only, server total unchanged
      serverTotal: 299.99,
      clientTotal: 239.99,
    },
    userId: "user_601",
    resolved: false,
  },

  // Email errors
  {
    id: "log_016",
    timestamp: "2026-05-06T08:02:11.443Z",
    level: "error",
    service: "email",
    message: "SMTP connection failed — order confirmation not sent",
    meta: {
      orderId: "ord_88850",
      recipient: "customer@example.com",
      smtpError: "ECONNREFUSED 127.0.0.1:587",
      // BUG: error swallowed, customer never notified of failure
      errorSwallowed: true,
      fallbackAttempted: false,
    },
    userId: "user_701",
    resolved: false,
  },
  {
    id: "log_017",
    timestamp: "2026-05-06T08:14:55.221Z",
    level: "error",
    service: "email",
    message: "SMTP credentials exposed in error log",
    meta: {
      // BUG: credentials logged on connection failure
      smtpUser: "noreply@shopexample.com",
      smtpPass: "Sup3rS3cr3tPassw0rd!",
      host: "smtp.sendgrid.net",
    },
    resolved: false,
  },

  // Performance / N+1 issues
  {
    id: "log_018",
    timestamp: "2026-05-06T09:00:44.882Z",
    level: "warn",
    service: "api",
    message: "N+1 query detected on products listing",
    meta: {
      endpoint: "/api/products",
      productCount: 8,
      // BUG: 1 query for products + 8 separate queries for reviews each
      totalQueries: 9,
      totalDurationMs: 1847,
      recommendation: "Use JOIN or batch fetch",
    },
    resolved: false,
  },
  {
    id: "log_019",
    timestamp: "2026-05-06T09:22:17.334Z",
    level: "warn",
    service: "api",
    message: "Products API returned all records without pagination",
    meta: {
      endpoint: "/api/products",
      recordsReturned: 94821,
      // BUG: no LIMIT clause, no pagination params enforced
      limitEnforced: false,
      responseBodyBytes: 48291847,
    },
    resolved: false,
  },

  // Frontend errors
  {
    id: "log_020",
    timestamp: "2026-05-06T10:01:33.991Z",
    level: "error",
    service: "frontend",
    message: "Unhandled promise rejection in CartItem quantity update",
    meta: {
      component: "CartItem",
      // BUG: no .catch() on fetch call, browser throws unhandled rejection
      error: "TypeError: Failed to fetch",
      userAction: "increment quantity",
      cartCorrupted: true,
    },
    userId: "user_801",
    resolved: false,
  },
  {
    id: "log_021",
    timestamp: "2026-05-06T10:15:22.003Z",
    level: "warn",
    service: "frontend",
    message: "console.log with sensitive data left in production",
    meta: {
      file: "components/CheckoutForm.tsx",
      line: 47,
      // BUG: card number printed to browser console
      loggedData: "Card number: 4111111111111111, CVV: 123",
    },
    resolved: false,
  },
  {
    id: "log_022",
    timestamp: "2026-05-06T10:44:09.551Z",
    level: "error",
    service: "frontend",
    message: "XSS vulnerability: product description rendered as raw HTML",
    meta: {
      component: "ProductCard",
      productId: "prod_001",
      // BUG: dangerouslySetInnerHTML used without sanitization
      unsanitizedContent: "<script>document.cookie='stolen='+document.cookie</script>",
    },
    resolved: false,
  },
  {
    id: "log_023",
    timestamp: "2026-05-06T11:02:44.881Z",
    level: "warn",
    service: "frontend",
    message: "React hydration mismatch on homepage",
    meta: {
      component: "HomePage",
      // BUG: Math.random() used in server component
      serverRendered: "prod_003",
      clientRendered: "prod_007",
      cause: "Math.random() non-deterministic between server/client",
    },
    resolved: false,
  },
]
