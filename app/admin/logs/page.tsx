import { SEED_LOGS, LogEntry } from "@/data/seed-errors"

const LEVEL_STYLES = {
  error: { badge: "bg-red-100 text-red-700 border-red-200", dot: "bg-red-500", row: "border-l-4 border-red-400" },
  warn: { badge: "bg-yellow-100 text-yellow-700 border-yellow-200", dot: "bg-yellow-500", row: "border-l-4 border-yellow-400" },
  info: { badge: "bg-blue-100 text-blue-700 border-blue-200", dot: "bg-blue-400", row: "border-l-4 border-blue-300" },
  debug: { badge: "bg-gray-100 text-gray-600 border-gray-200", dot: "bg-gray-400", row: "border-l-4 border-gray-300" },
}

const SERVICE_COLORS: Record<string, string> = {
  payments: "text-red-600 bg-red-50",
  inventory: "text-orange-600 bg-orange-50",
  database: "text-purple-600 bg-purple-50",
  auth: "text-blue-600 bg-blue-50",
  cart: "text-teal-600 bg-teal-50",
  email: "text-pink-600 bg-pink-50",
  api: "text-indigo-600 bg-indigo-50",
  frontend: "text-yellow-700 bg-yellow-50",
  webhooks: "text-green-600 bg-green-50",
}

function LogRow({ log }: { log: LogEntry }) {
  const style = LEVEL_STYLES[log.level]
  const svcColor = SERVICE_COLORS[log.service] ?? "text-gray-600 bg-gray-50"

  return (
    <div className={`bg-white rounded-xl mb-3 p-4 ${style.row} shadow-sm`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${style.dot}`} />
          <span className={`text-xs font-bold px-2 py-0.5 rounded border uppercase tracking-wide ${style.badge}`}>
            {log.level}
          </span>
          <span className={`text-xs font-medium px-2 py-0.5 rounded ${svcColor}`}>
            {log.service}
          </span>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          {log.traceId && (
            <span className="text-xs text-gray-400 font-mono">{log.traceId}</span>
          )}
          <span className="text-xs text-gray-400 font-mono">
            {new Date(log.timestamp).toLocaleTimeString()}
          </span>
          {!log.resolved && (
            <span className="text-xs bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-full">
              unresolved
            </span>
          )}
        </div>
      </div>

      <p className="mt-2 text-sm font-medium text-gray-900">{log.message}</p>

      {log.meta && (
        <details className="mt-2">
          <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-600 select-none">
            Show metadata
          </summary>
          <pre className="mt-2 text-xs bg-gray-50 border border-gray-200 rounded-lg p-3 overflow-x-auto text-gray-700 leading-relaxed">
            {JSON.stringify(log.meta, null, 2)}
          </pre>
        </details>
      )}

      {log.userId && (
        <p className="mt-2 text-xs text-gray-400">user: {log.userId}</p>
      )}
    </div>
  )
}

export default function AdminLogsPage() {
  const errorCount = SEED_LOGS.filter((l) => l.level === "error").length
  const warnCount = SEED_LOGS.filter((l) => l.level === "warn").length
  const unresolvedCount = SEED_LOGS.filter((l) => !l.resolved).length

  const services = Array.from(new Set(SEED_LOGS.map((l) => l.service)))

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-2xl font-bold text-gray-900">Error Logs</h1>
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-sm text-gray-500">live</span>
        </div>
        <p className="text-sm text-gray-500">Seeded log entries from ShopDebug e-commerce store. All entries are intentional bugs for debugging practice.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Entries", value: SEED_LOGS.length, color: "text-gray-900" },
          { label: "Errors", value: errorCount, color: "text-red-600" },
          { label: "Warnings", value: warnCount, color: "text-yellow-600" },
          { label: "Unresolved", value: unresolvedCount, color: "text-red-600" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Services */}
      <div className="flex flex-wrap gap-2 mb-6">
        <span className="text-xs text-gray-500 self-center">Filter by service:</span>
        {services.map((svc) => {
          const count = SEED_LOGS.filter((l) => l.service === svc).length
          return (
            <span key={svc} className={`text-xs px-2.5 py-1 rounded-full font-medium ${SERVICE_COLORS[svc] ?? "bg-gray-50 text-gray-600"}`}>
              {svc} ({count})
            </span>
          )
        })}
      </div>

      {/* Log entries */}
      <div>
        {SEED_LOGS.map((log) => (
          <LogRow key={log.id} log={log} />
        ))}
      </div>
    </div>
  )
}
