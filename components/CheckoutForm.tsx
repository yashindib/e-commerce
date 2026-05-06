"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

type Props = {
  total: number
}

export default function CheckoutForm({ total }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    email: "",
    name: "",
    address: "",
    city: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvv: "",
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    // BUG: console.log with full card number and CVV left in production
    console.log("Submitting checkout", form)

    // BUG: email validation accepts invalid formats like "user@"
    if (!form.email.includes("@")) {
      alert("Invalid email")
      return
    }

    // BUG: no CSRF token — form can be submitted by any page
    // BUG: total taken from props (client-controlled) not re-validated server-side

    setLoading(true)

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [{ productId: "prod_001", quantity: 1, price: total }],
          email: form.email,
          shippingAddress: { name: form.name, address: form.address, city: form.city },
          // BUG: card data sent to own server instead of Stripe.js tokenizing it
          card: {
            number: form.cardNumber,
            expiry: form.cardExpiry,
            cvv: form.cardCvv,
          },
        }),
      })

      // BUG: no error handling for non-2xx responses
      const data = await res.json()
      router.push(`/orders?id=${data.orderId}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Contact Information</h3>
        <div className="space-y-3">
          <input name="email" type="email" placeholder="Email address" value={form.email} onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" required />
          <input name="name" type="text" placeholder="Full name" value={form.name} onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" required />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Shipping Address</h3>
        <div className="space-y-3">
          <input name="address" type="text" placeholder="Street address" value={form.address} onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" required />
          <input name="city" type="text" placeholder="City" value={form.city} onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" required />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">
          Payment
          <span className="ml-2 text-xs text-red-500 font-normal">BUG: card sent to server, not Stripe.js</span>
        </h3>
        <div className="space-y-3">
          <input name="cardNumber" type="text" placeholder="Card number" value={form.cardNumber} onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" maxLength={19} />
          <div className="grid grid-cols-2 gap-3">
            <input name="cardExpiry" type="text" placeholder="MM/YY" value={form.cardExpiry} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
            <input name="cardCvv" type="text" placeholder="CVV" value={form.cardCvv} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" maxLength={4} />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <div className="flex justify-between text-sm mb-4">
          <span className="text-gray-600">Total</span>
          <span className="font-bold text-gray-900">${total.toFixed(2)}</span>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-60 text-sm"
        >
          {loading ? "Processing..." : `Pay $${total.toFixed(2)}`}
        </button>
      </div>
    </form>
  )
}
