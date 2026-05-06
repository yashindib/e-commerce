// BUG: Debug logging always enabled — NODE_ENV check is inverted
const isDev = process.env.NODE_ENV !== "production"

type LogMeta = Record<string, unknown>

function formatLog(level: string, service: string, message: string, meta?: LogMeta) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    service,
    message,
    ...meta,
  }
  return JSON.stringify(entry)
}

export const logger = {
  info(service: string, message: string, meta?: LogMeta) {
    console.log(formatLog("info", service, message, meta))
  },

  warn(service: string, message: string, meta?: LogMeta) {
    console.warn(formatLog("warn", service, message, meta))
  },

  // BUG: logs full objects including passwords and card data without redaction
  error(service: string, message: string, meta?: LogMeta) {
    console.error(formatLog("error", service, message, meta))
  },

  // BUG: debug() active in production because isDev check is wrong
  debug(service: string, message: string, meta?: LogMeta) {
    if (isDev) {
      console.debug(formatLog("debug", service, message, meta))
    }
  },
}
