import ProductCard from "@/components/ProductCard"
import { PRODUCTS } from "@/data/products"

// BUG: no Suspense / loading state — page blocks until all product fetches complete
// BUG: this triggers N+1 pattern (each product fetched individually for review count)
export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string }>
}) {
  const { category, search } = await searchParams

  // BUG: simulate the N+1 query (1 product list + 1 review fetch per product)
  await new Promise((r) => setTimeout(r, 400))

  let products = PRODUCTS
  if (category) {
    products = products.filter((p) => p.category === category)
  }
  if (search) {
    // BUG: search not sanitized — if rendered as HTML it would be XSS
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase())
    )
  }

  const categories = Array.from(new Set(PRODUCTS.map((p) => p.category)))

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          {search && (
            <p className="text-sm text-gray-500 mt-1">
              Results for: <strong>{search}</strong>
              <span className="ml-2 text-xs text-amber-600">⚠ BUG: input not sanitized</span>
            </p>
          )}
        </div>
        <div className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 max-w-xs">
          ⚠ N+1 query: {products.length} products = {products.length + 1} DB calls
        </div>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        <a href="/products"
          className={`px-3 py-1.5 rounded-full text-sm font-medium border ${!category ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-600 border-gray-300 hover:border-indigo-400"}`}>
          All
        </a>
        {categories.map((cat) => (
          <a key={cat} href={`/products?category=${cat}`}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border capitalize ${category === cat ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-600 border-gray-300 hover:border-indigo-400"}`}>
            {cat}
          </a>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16 text-gray-500">No products found.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
