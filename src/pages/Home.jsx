import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Smartphone } from 'lucide-react'
import { getCatalogue, getFeaturedProducts } from '../api/catalogue'
import ProductCard from '../components/catalogue/ProductCard'

const categories = [
  { label: 'All Phones', to: '/products' },
  { label: 'iPhone', to: '/iphone' },
  { label: 'Samsung', to: '/samsung' },
  { label: 'OnePlus', to: '/oneplus' },
]

export default function Home() {
  const [items, setItems] = useState([])
  const [featuredItems, setFeaturedItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    getCatalogue({ page: 1, pageSize: 5, sort: 'newest' }, { signal: controller.signal })
      .then((data) => {
        if (active) setItems(data.items)
      })
      .catch((err) => {
        if (active && err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    getFeaturedProducts({ signal: controller.signal })
      .then((featured) => {
        if (active) setFeaturedItems(featured)
      })
      .catch((err) => {
        if (active && err.name !== 'AbortError') setFeaturedItems([])
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  return (
    <>
      <section className="relative overflow-hidden px-5 pb-8 pt-6 sm:px-10">
        <div className="pointer-events-none absolute -right-20 top-0 h-full w-2/3 rounded-l-[200px] bg-gradient-to-br from-red-100 to-red-200/60" />

        <div className="relative z-10 max-w-2xl">
          

          <h1 className="mt-5 text-4xl font-extrabold leading-tight text-gray-900 sm:text-5xl">
            Find your next phone with{' '}
            <span className="text-red-600">JAF PLANET</span>
          </h1>
          <p className="mt-3 max-w-xl text-base text-gray-700">
            Browse brand new and pre-owned phones and enquire directly.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/products"
              className="flex items-center justify-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-red-300 transition hover:bg-red-700"
            >
              Browse all phones
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/iphone"
              className="flex items-center justify-center gap-2 rounded-full border border-red-200 bg-white px-6 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-50"
            >
              Shop iPhones
            </Link>
          </div>
        </div>
      </section>

      <section className="px-5 sm:px-10">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {categories.map((category) => (
            <Link
              key={category.to}
              to={category.to}
              className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 bg-white p-3 transition hover:border-red-300 hover:shadow-sm"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-50 text-red-600">
                <Smartphone className="h-6 w-6" strokeWidth={1.5} />
              </div>
              <span className="text-xs font-semibold text-gray-800">{category.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {featuredItems.length > 0 && (
        <section className="px-5 pb-2 pt-10 sm:px-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-red-600">Featured picks</p>
              <h2 className="text-xl font-extrabold text-gray-900 sm:text-2xl">
                Handpicked for you
              </h2>
            </div>
            <Link
              to="/products"
              className="flex items-center gap-1 text-sm font-semibold text-red-600 hover:underline"
            >
              Browse all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-5">
            {featuredItems.map((item) => (
              <div key={`featured-${item.id}`} className="w-[44vw] min-w-[160px] max-w-[220px] shrink-0 snap-start sm:w-auto sm:min-w-0 sm:max-w-none sm:shrink">
                <ProductCard item={item} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="px-5 pb-8 pt-10 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-red-600">Latest arrivals</p>
            <h2 className="text-xl font-extrabold text-gray-900 sm:text-2xl">Explore Our Collection</h2>
          </div>
          <Link
            to="/products"
            className="flex items-center gap-1 text-sm font-semibold text-red-600 hover:underline"
          >
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          {loading ? (
            <p className="py-6 text-sm text-gray-500">Loading products...</p>
          ) : error ? (
            <p className="py-6 text-sm text-red-500">
              Could not load products right now. Please try again.
            </p>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
              <p className="text-sm font-semibold text-gray-900">No products listed yet</p>
              <p className="mt-1 text-sm text-gray-600">
                Browse all products to see the latest available stock.
              </p>
              <Link
                to="/products"
                className="mt-4 inline-block rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                View products
              </Link>
            </div>
          ) : (
            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-5">
              {items.map((item) => (
                <div key={item.id} className="w-[44vw] min-w-[160px] max-w-[220px] shrink-0 snap-start sm:w-auto sm:min-w-0 sm:max-w-none sm:shrink">
                  <ProductCard item={item} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
