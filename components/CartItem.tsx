"use client"

import { useState } from "react"
import { Product } from "@/data/products"

type Props = {
  productId: string
  product: Product
  quantity: number
  onRemove: (productId: string) => void
}

export default function CartItem({ productId, product, quantity, onRemove }: Props) {
  const [qty, setQty] = useState(quantity)
  const [updating, setUpdating] = useState(false)

  // BUG: no debounce — rapid clicks fire many concurrent requests
  async function updateQuantity(newQty: number) {
    setQty(newQty) // optimistic update
    setUpdating(true)

    // BUG: no .catch() — unhandled promise rejection if network fails
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-id": "demo-user" },
      body: JSON.stringify({ productId, quantity: newQty - qty }),
    })

    // BUG: optimistic update never rolled back on failure
    setUpdating(false)
  }

  const lineTotal = product.price * qty

  return (
    <div className="flex items-center gap-4 py-4 border-b border-gray-100 last:border-0">
      <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0">
        {product.images[0] ? (
          // BUG: no alt text
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.images[0]} className="w-full h-full object-cover rounded-lg" />
        ) : (
          <div className="w-full h-full bg-gray-200 rounded-lg" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
        <p className="text-xs text-gray-500 mt-0.5">${product.price.toFixed(2)} each</p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => qty > 1 && updateQuantity(qty - 1)}
          disabled={updating || qty <= 1}
          className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-40"
        >
          -
        </button>
        <span className="text-sm font-medium w-6 text-center">{qty}</span>
        <button
          onClick={() => updateQuantity(qty + 1)}
          disabled={updating}
          className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-40"
        >
          +
        </button>
      </div>

      <div className="text-sm font-semibold text-gray-900 w-20 text-right">
        ${lineTotal.toFixed(2)}
      </div>

      <button
        onClick={() => onRemove(productId)}
        className="text-gray-400 hover:text-red-500 ml-2"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}
