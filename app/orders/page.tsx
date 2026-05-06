// BUG: no auth check — anyone can view order history
import Link from "next/link"

const MOCK_ORDERS = [
  { id: "ord_88820", date: "2026-05-05", status: "shipped", total: 369.97, items: 3 },
  { id: "ord_88815", date: "2026-05-02", status: "delivered", total: 79.99, items: 1 },
  { id: "ord_88810", date: "2026-04-28", status: "processing", total: 129.98, items: 2 },
  { id: "ord_88805", date: "2026-04-20", status: "refund_failed", total: 49.99, items: 1 },
]

const STATUS_STYLES: Record<string, string> = {
  shipped: "bg-blue-100 text-blue-700",
  delivered: "bg-green-100 text-green-700",
  processing: "bg-yellow-100 text-yellow-700",
  refund_failed: "bg-red-100 text-red-700",
}

export default function OrdersPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-start justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Order History</h1>
        <div className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          ⚠ BUG: No auth check — all orders visible to any user
        </div>
      </div>

      <div className="space-y-4">
        {MOCK_ORDERS.map((order) => (
          <div key={order.id} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">{order.id}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {new Date(order.date).toLocaleDateString()} · {order.items} item{order.items !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLES[order.status] ?? "bg-gray-100 text-gray-600"}`}>
                  {order.status.replace("_", " ")}
                </span>
                <span className="text-sm font-bold text-gray-900">${order.total.toFixed(2)}</span>
              </div>
            </div>

            {order.status === "refund_failed" && (
              <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                ⚠ Refund failed silently — customer not notified. See log <code>log_016</code>.
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 text-center">
        <Link href="/" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
          ← Continue Shopping
        </Link>
      </div>
    </div>
  )
}
