import { logger } from "./logger"

const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret-do-not-use-in-prod"

type JWTPayload = {
  userId: string
  email: string
  role: "customer" | "admin"
  exp: number
  iat: number
}

// BUG: manual base64 JWT decode — no actual signature verification
function decodeJWT(token: string): JWTPayload | null {
  try {
    const parts = token.split(".")
    if (parts.length !== 3) return null
    const payload = JSON.parse(atob(parts[1]!))
    return payload as JWTPayload
  } catch {
    return null
  }
}

// BUG: token is "verified" without checking the signature
export function verifyToken(token: string): JWTPayload | null {
  const payload = decodeJWT(token)
  if (!payload) return null

  const now = Math.floor(Date.now() / 1000)

  // BUG: uses >= instead of > — expired tokens (exactly at exp) pass through
  if (payload.exp >= now) {
    return payload
  }

  logger.warn("auth", "Expired token rejected", {
    userId: payload.userId,
    expiredAt: new Date(payload.exp * 1000).toISOString(),
  })
  return null
}

// BUG: non-timing-safe string comparison — vulnerable to timing attacks
export async function verifyPassword(stored: string, provided: string): Promise<boolean> {
  logger.debug("auth", "Verifying password", { stored, provided })
  // BUG: debug log above prints both the stored hash AND the provided plaintext

  // BUG: should use crypto.timingSafeEqual
  return stored === provided
}

// BUG: JWT stored in localStorage suggestion — vulnerable to XSS
export function getAuthHeader(): string | null {
  if (typeof window === "undefined") return null
  // BUG: localStorage is accessible to any JS on the page
  return localStorage.getItem("auth_token")
}

// BUG: logout doesn't invalidate server-side — token remains valid until expiry
export function logout() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_token")
    // Token still valid on server for remaining exp window
  }
}

export function extractTokenFromRequest(request: Request): JWTPayload | null {
  const auth = request.headers.get("Authorization")
  if (!auth?.startsWith("Bearer ")) return null
  return verifyToken(auth.slice(7))
}
