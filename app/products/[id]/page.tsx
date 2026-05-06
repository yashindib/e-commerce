import { notFound } from "next/navigation"
import Link from "next/link"
import { PRODUCTS, REVIEWS } from "@/data/products"

// BUG: no ErrorBoundary wrapping this page — any error crashes the whole page
export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const product = PRODUCTS.find((p) => p.id === id)

  if (!product) notFound()

  const reviews = REVIEWS.filter((r) => r.productId === id)

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/products" className="text-sm text-indigo-600 hover:text-indigo-700 mb-6 inline-block">
        ← Back to Products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image */}
        <div className="aspect-square bg-gray-100 rounded-2xl flex items-center justify-center">
          {product.images[0] ? (
            // BUG: no alt text — accessibility violation
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.images[0]} className="w-full h-full object-cover rounded-2xl" />
          ) : (
            <svg className="w-24 h-24 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="text-sm text-indigo-600 font-semibold uppercase tracking-wide">{product.category}</p>
          <h1 className="text-3xl font-bold text-gray-900 mt-2">{product.name}</h1>

          <div className="flex items-center gap-3 mt-4">
            <span className="text-3xl font-bold text-gray-900">${product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <span className="text-xl text-gray-400 line-through">${product.originalPrice.toFixed(2)}</span>
            )}
          </div>

          {/* BUG: dangerouslySetInnerHTML without sanitization — XSS */}
          <div className="mt-4 text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg p-3">
            ⚠ BUG: description rendered via dangerouslySetInnerHTML without sanitization
          </div>
          <div
            className="mt-3 text-gray-600 text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: product.description }}
          />

          <div className="mt-6 space-y-2 text-sm text-gray-500">
            <p>SKU: <span className="text-gray-700">{product.sku}</span></p>
            <p>Weight: <span className="text-gray-700">{product.weight}kg</span></p>
            <p>
              Stock:{" "}
              <span className={product.stock === 0 ? "text-red-600 font-medium" : product.stock <= 5 ? "text-amber-600 font-medium" : "text-green-600 font-medium"}>
                {product.stock === 0 ? "Out of Stock" : `${product.stock} available`}
              </span>
            </p>
          </div>

          {/* BUG: add to cart does not check authentication */}
          <button
            disabled={product.stock === 0}
            onClick={() => {}}
            className="mt-8 w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
          </button>
          {product.stock === 0 && (
            <p className="text-xs text-amber-600 mt-2 text-center">
              ⚠ BUG: oversell possible — stock check not atomic
            </p>
          )}
        </div>
      </div>

      {/* Reviews */}
      {reviews.length > 0 && (
        <div className="mt-16">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Reviews</h2>
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-gray-900">{review.userName}</p>
                  <p className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex mb-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <svg key={i} className={`w-4 h-4 ${i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"}`} viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-sm text-gray-600">{review.comment}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
