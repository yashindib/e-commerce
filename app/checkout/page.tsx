// BUG: no auth check — unauthenticated users can reach checkout
// BUG: no server-side cart validation — price from URL param accepted
import CheckoutForm from "@/components/CheckoutForm"
import { PRODUCTS } from "@/data/products"

const MOCK_ITEMS = [
  { productId: "prod_001", quantity: 1 },
  { productId: "prod_003", quantity: 2 },
]

export default function CheckoutPage() {
  // BUG: total calculated from client data, not re-validated server-side
  const total = MOCK_ITEMS.reduce((sum, item) => {
    const product = PRODUCTS.find((p) => p.id === item.productId)
    return sum + (product?.price ?? 0) * item.quantity
  }, 0)

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Checkout</h1>

      <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700">
        <strong>⚠ Active bugs on this page:</strong>
        <ul className="mt-1 space-y-1 list-disc list-inside">
          <li>No authentication check — anyone can place orders</li>
          <li>Card number logged to browser console on submit</li>
          <li>Card data sent to own server instead of Stripe.js</li>
          <li>No CSRF protection on the form</li>
          <li>No idempotency key — retry causes double charge</li>
        </ul>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Order Items</h2>
        {MOCK_ITEMS.map((item) => {
          const product = PRODUCTS.find((p) => p.id === item.productId)
          if (!product) return null
          return (
            <div key={item.productId} className="flex justify-between text-sm py-2 border-b border-gray-50 last:border-0">
              <span className="text-gray-700">{product.name} × {item.quantity}</span>
              <span className="font-medium">${(product.price * item.quantity).toFixed(2)}</span>
            </div>
          )
        })}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <CheckoutForm total={total} />
      </div>
    </div>
  )
}
