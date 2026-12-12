import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ImageIcon } from 'lucide-react'
import { getCatalogue, getFeaturedProducts } from '../api/catalogue'
import ProductCard from '../components/catalogue/ProductCard'


const BANNER_IMAGE = 'Untitled Design.jpg.jpeg'

const categories = [
  { label: 'All Phones', to: '/products', image: 'Modern Smartphone Collection on White.png' },
  { label: 'iPhone', to: '/iphone', image: 'Silver and Amber Smartphone Pair.png' },
  { label: 'Samsung', to: '/samsung', image: 'Samsung-Style Smartphone Duo-3.png' },
  { label: 'OnePlus', to: '/oneplus', image: 'OnePlus-Style Smartphone Pair-4.png' },
]

function SectionHeader({ title, to, linkLabel, showHint = false }) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-neutral-950 sm:text-2xl">
          {title}
        </h2>
        {showHint && (
          <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-neutral-500 sm:hidden">
            Swipe to see more
            <ArrowRight className="h-3 w-3" />
          </p>
        )}
      </div>
      <Link to={to} className="text-sm font-semibold text-red-600 hover:underline">
        {linkLabel}
      </Link>
    </div>
  )
}

function ProductRow({ items, keyPrefix = '' }) {
  return (
    <div className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-5">
      {items.map((item) => (
        <div
          key={`${keyPrefix}${item.id}`}
          className="w-[calc((100%-0.75rem)/2)] shrink-0 snap-start sm:w-auto sm:shrink"
        >
          <ProductCard item={item} />
        </div>
      ))}
    </div>
  )
}

export default function Home() {
  const [items, setItems] = useState([])
  const [featuredItems, setFeaturedItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    getCatalogue({ page: 1, pageSize: 6, sort: 'newest' }, { signal: controller.signal })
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
      {/* ---------------- BANNER ---------------- */}
      <section className="px-4 pt-0 sm:px-10 sm:pt-3">
        <div className="relative isolate flex min-h-[220px] flex-col justify-between overflow-hidden rounded-3xl bg-neutral-900 sm:min-h-[460px]">
          {/* On phones the crop is anchored to the right side of the banner. */}
          {BANNER_IMAGE ? (
            <img
              src={BANNER_IMAGE}
              alt=""
              className="absolute inset-0 -z-20 h-full w-full object-cover object-right sm:object-center"
            />
          ) : (
            <div className="absolute inset-0 -z-20 flex items-center justify-center bg-neutral-800 text-neutral-600">
              <div className="flex flex-col items-center gap-2 text-xs">
                <ImageIcon className="h-8 w-8" strokeWidth={1.5} />
                Banner image goes here
              </div>
            </div>
          )}
          {/* Darker from the left on phones so the right side of the banner stays visible. */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/30 to-transparent sm:bg-gradient-to-b sm:from-black/50 sm:via-black/20 sm:to-black/80" />

          <div className="p-4 sm:p-10">
           
          </div>

          <div className="p-4 sm:p-10">
            <h1 className="max-w-md text-2xl font-extrabold leading-[1.05] text-white sm:text-5xl">
              Find your next phone
            </h1>
            <p className="mt-2 max-w-sm text-xs text-neutral-200 sm:mt-3 sm:text-sm">
              Brand new and pre-owned phones. Browse and enquire directly.
            </p>
            <Link
              to="/products"
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-red-900/40 transition hover:bg-red-700 sm:mt-5 sm:px-6 sm:py-3 sm:text-sm"
            >
              Discover
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- CATEGORY CIRCLES ---------------- */}
      <section className="px-4 pt-6 sm:px-10">
        <div className="grid grid-cols-4 gap-2 sm:gap-6">
          {categories.map((category) => (
            <Link
              key={category.to}
              to={category.to}
              className="group flex flex-col items-center gap-2"
            >
              <div className="flex aspect-square w-full max-w-[96px] items-center justify-center overflow-hidden rounded-full border-2 border-neutral-200 bg-white transition group-hover:border-red-600">
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.label}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon className="h-6 w-6 text-neutral-300" strokeWidth={1.5} />
                )}
              </div>
              <span className="text-center text-xs font-semibold text-neutral-900">
                {category.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------- FEATURED ---------------- */}
      {featuredItems.length > 0 && (
        <section className="px-4 pt-8 sm:px-10">
          <SectionHeader
            title="Handpicked for you"
            to="/products"
            linkLabel="View all"
            showHint
          />
          <ProductRow items={featuredItems} keyPrefix="featured-" />
        </section>
      )}

      {/* ---------------- LATEST ---------------- */}
      <section className="px-4 pb-24 pt-8 sm:px-10 sm:pb-10">
        <SectionHeader title="Latest arrivals" to="/products" linkLabel="View all" showHint />

        {loading ? (
          <p className="py-6 text-sm text-neutral-500">Loading products...</p>
        ) : error ? (
          <p className="py-6 text-sm text-red-600">
            Could not load products right now. Please try again.
          </p>
        ) : items.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-neutral-200 bg-white p-8 text-center">
            <p className="text-sm font-semibold text-neutral-950">No products listed yet</p>
            <p className="mt-1 text-sm text-neutral-600">
              Browse all products to see the latest available stock.
            </p>
            <Link
              to="/products"
              className="mt-4 inline-block rounded-full bg-neutral-950 px-5 py-2 text-sm font-semibold text-white hover:bg-red-600"
            >
              View products
            </Link>
          </div>
        ) : (
          <ProductRow items={items} />
        )}
      </section>
    </>
  )
}