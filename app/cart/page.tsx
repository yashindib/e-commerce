"use client"

import { useState } from "react"
import Link from "next/link"
import CartItem from "@/components/CartItem"
import { PRODUCTS } from "@/data/products"

const MOCK_CART = [
  { productId: "prod_001", quantity: 1 },
  { productId: "prod_003", quantity: 2 },
  { productId: "prod_005", quantity: 1 },
]

export default function CartPage() {
  const [cart, setCart] = useState(MOCK_CART)
  const [coupon, setCoupon] = useState("")
  const [discount, setDiscount] = useState(0)

  const items = cart.map((item) => ({
    ...item,
    product: PRODUCTS.find((p) => p.id === item.productId)!,
  })).filter((i) => i.product)

  // BUG: floating point precision — 29.99 + 34.99*2 + 49.99 = 149.96000000000001
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const shipping = subtotal > 100 ? 0 : 9.99

  // BUG: discount applied client-side only — server total not recalculated
  const discountAmount = subtotal * (discount / 100)
  const total = subtotal - discountAmount + shipping

  function applyCoupon() {
    if (coupon === "SAVE20") {
      setDiscount(20)
      // BUG: server not notified of discount — charge will be full price
    } else {
      alert("Invalid coupon code")
    }
  }

  function removeItem(productId: string) {
    setCart((prev) => prev.filter((i) => i.productId !== productId))
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 mb-4">Your cart is empty.</p>
        <Link href="/products" className="text-indigo-600 font-medium hover:text-indigo-700">Browse Products</Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-200 px-6">
            {items.map((item) => (
              <CartItem
                key={item.productId}
                productId={item.productId}
                product={item.product}
                quantity={item.quantity}
                onRemove={removeItem}
              />
            ))}
          </div>

          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700">
            <strong>⚠ Active bugs on this page:</strong>
            <ul className="mt-1 space-y-1 list-disc list-inside">
              <li>Float precision: subtotal = {subtotal} (expected 149.96)</li>
              <li>Coupon SAVE20 only applied client-side — server charges full price</li>
              <li>Quantity +/- has no debounce — rapid clicks fire concurrent requests</li>
              <li>No cart.catch() — quantity update failures silently ignored</li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Order Summary</h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({discount}%)</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="border-t border-gray-100 pt-2 flex justify-between font-semibold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <input
                type="text"
                placeholder="Coupon code"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button onClick={applyCoupon} className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200">
                Apply
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">Try: SAVE20</p>

            <Link
              href="/checkout"
              className="mt-6 block w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl text-center hover:bg-indigo-700 text-sm"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
