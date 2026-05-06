import Link from "next/link"
import ProductCard from "@/components/ProductCard"
import { PRODUCTS } from "@/data/products"

export default function HomePage() {
  // BUG: Math.random() in server component causes hydration mismatch
  const featured = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)]!
  const available = PRODUCTS.filter((p) => p.stock > 0).slice(0, 4)

  return (
    <div>
      {/* Hero */}
      <div className="bg-indigo-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded animate-pulse">
              BUGGY DEMO
            </span>
            <span className="text-indigo-200 text-sm">23 intentional errors seeded</span>
          </div>
          <h1 className="text-4xl font-bold mb-4">ShopDebug Store</h1>
          <p className="text-indigo-200 text-lg mb-8 max-w-xl">
            A Next.js e-commerce store packed with realistic bugs — payment errors, race conditions,
            XSS vulnerabilities, and more. Check the Logs panel to see them all.
          </p>
          <div className="flex gap-3 flex-wrap">
            <Link href="/products" className="px-6 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50">
              Browse Products
            </Link>
            <Link href="/admin/logs" className="px-6 py-3 bg-indigo-500 text-white font-semibold rounded-lg hover:bg-indigo-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></span>
              View Error Logs
            </Link>
          </div>
        </div>
      </div>

      {/* Featured */}
      {featured && (
        <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Featured</h2>
              <p className="text-xs text-amber-600 mt-0.5">⚠ BUG: Math.random() in server component causes hydration mismatch</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-6 flex items-center gap-8">
            <div className="w-40 h-40 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg className="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-xs text-indigo-600 font-semibold uppercase tracking-wide">{featured.category}</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{featured.name}</h3>
              <div className="flex items-center gap-3 mt-3">
                <span className="text-3xl font-bold text-gray-900">${featured.price.toFixed(2)}</span>
                {featured.originalPrice && (
                  <span className="text-lg text-gray-400 line-through">${featured.originalPrice.toFixed(2)}</span>
                )}
              </div>
              <Link href={`/products/${featured.id}`}
                className="mt-4 inline-block px-6 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 text-sm">
                View Product
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">In Stock</h2>
          <Link href="/products" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">View all →</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {available.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>

      {/* Bug summary */}
      <div className="max-w-7xl mx-auto px-4 pb-16 sm:px-6 lg:px-8">
        <div className="bg-gray-900 rounded-2xl p-8 text-white">
          <h2 className="text-xl font-bold mb-6">Seeded Issues Overview</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {[
              { label: "Payment Errors", count: 4, color: "text-red-400" },
              { label: "Security Bugs", count: 6, color: "text-orange-400" },
              { label: "Race Conditions", count: 3, color: "text-yellow-400" },
              { label: "Data Leaks", count: 5, color: "text-purple-400" },
            ].map((cat) => (
              <div key={cat.label}>
                <p className={`text-3xl font-bold ${cat.color}`}>{cat.count}</p>
                <p className="text-gray-400 text-sm mt-1">{cat.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-6 border-t border-gray-800">
            <Link href="/admin/logs" className="text-indigo-400 hover:text-indigo-300 text-sm font-medium">
              View all 23 error log entries →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
