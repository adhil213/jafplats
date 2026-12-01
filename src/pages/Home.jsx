import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Cpu,
  Camera,
  Smartphone,
  BatteryFull,
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Truck,
  Handshake,
  MapPin,
} from 'lucide-react'
import { getProducts, getCachedProducts, formatPrice } from '../api/products'

const specs = [
  { icon: Cpu, label: 'A19 Pro Chip' },
  { icon: Camera, label: '48MP Pro Camera' },
  { icon: Smartphone, label: 'ProMotion 120Hz' },
  { icon: BatteryFull, label: 'All-day Battery' },
]

const categories = ['iPhones', 'iPads', 'MacBooks', 'Apple Watch', 'AirPods', 'Accessories']

const features = [
  { icon: ShieldCheck, title: 'Genuine Products', desc: '100% original Apple products' },
  { icon: Truck, title: 'Same Day Enquiry', desc: 'Quick response on WhatsApp' },
  { icon: Handshake, title: 'Best Price', desc: 'Competitive and transparent' },
  { icon: MapPin, title: 'Multiple Branches', desc: 'Choose your nearest branch' },
]

export default function Home() {
  const [activeCategory, setActiveCategory] = useState('iPhones')
  const [activeSlide, setActiveSlide] = useState(0)
  const [products, setProducts] = useState(() => getCachedProducts() ?? [])
  const [loading, setLoading] = useState(() => getCachedProducts() == null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (getCachedProducts()) return
    let active = true
    getProducts()
      .then((data) => active && setProducts(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      {/* BANNER */}
      <section className="relative grid items-center gap-8 overflow-hidden px-5 pb-10 pt-6 sm:px-10 md:grid-cols-2">
        <div className="pointer-events-none absolute -right-20 top-0 h-full w-2/3 rounded-l-[200px] bg-gradient-to-br from-purple-100 to-purple-300/60 blur-sm" />

        <div className="relative z-10">
          <span className="inline-block rounded-full bg-purple-100 px-4 py-1 text-xs font-semibold text-purple-700">
            New Arrival
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-tight text-gray-900 sm:text-5xl lg:text-6xl">
            iPhone <span className="text-purple-600">17 Pro</span>
          </h1>
          <p className="mt-2 text-base font-medium text-gray-800 sm:text-lg">The most powerful iPhone yet.</p>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-3">
            {specs.map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-2 text-center">
                <Icon className="h-6 w-6 text-gray-800" strokeWidth={1.5} />
                <span className="text-xs font-medium text-gray-700">{label}</span>
              </div>
            ))}
          </div>

          <button className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-300 transition hover:bg-purple-700 sm:w-auto">
            <MessageCircle className="h-4 w-4" />
            Enquire Now on WhatsApp
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* BANNER IMAGE PLACEHOLDER */}
        <div className="relative z-10 flex h-64 items-center justify-center sm:h-96">
          <div className="h-full w-full rounded-3xl bg-white/40 ring-1 ring-purple-200" />
        </div>

        <div className="relative z-10 flex gap-2 md:col-span-2 md:-mt-4 md:justify-start">
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              onClick={() => setActiveSlide(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-2 rounded-full transition-all ${
                activeSlide === i ? 'w-6 bg-purple-600' : 'w-2 bg-purple-300'
              }`}
            />
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="px-5 sm:px-10">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex flex-col items-center gap-2 rounded-xl border p-3 transition ${
                activeCategory === cat
                  ? 'border-purple-400 bg-purple-100 shadow-sm'
                  : 'border-gray-100 bg-white hover:border-purple-200'
              }`}
            >
              {/* CATEGORY IMAGE PLACEHOLDER */}
              <div className="h-12 w-12 rounded-lg bg-gray-200" />
              <span className="text-xs font-semibold text-gray-800">{cat}</span>
            </button>
          ))}
        </div>
      </section>

      {/* COLLECTION */}
      <section className="px-5 pb-8 pt-10 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-purple-600">Latest iPhones</p>
            <h2 className="text-xl font-extrabold text-gray-900 sm:text-2xl">Explore Our iPhone Collection</h2>
          </div>
          <Link to="/iphone" className="flex items-center gap-1 text-sm font-semibold text-purple-600 hover:underline">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {loading && (
            <p className="col-span-full py-6 text-sm text-gray-500">Loading products...</p>
          )}
          {error && (
            <p className="col-span-full py-6 text-sm text-red-500">
              {error}. Make sure the JSON server is running.
            </p>
          )}
          {products.slice(0, 5).map((p) => (
            <Link
              key={p.code}
              to={`/iphone/${p.code}`}
              className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition hover:shadow-md"
            >
              {/* PRODUCT IMAGE PLACEHOLDER */}
              <div className="h-36 w-full rounded-xl bg-gray-200" />
              <h3 className="mt-3 text-sm font-bold text-gray-900">{p.name}</h3>
              <p className="text-xs text-gray-500">
                {p.storage} · {p.condition}
              </p>
              <p className="text-xs text-gray-500">
                From <span className="font-semibold text-gray-800">{formatPrice(p.price)}</span>
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURES BAR */}
      <section className="mx-5 mb-6 grid grid-cols-1 gap-4 rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm sm:mx-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-center gap-3">
            <Icon className="h-7 w-7 shrink-0 text-purple-600" strokeWidth={1.5} />
            <div>
              <p className="text-sm font-bold text-gray-900">{title}</p>
              <p className="text-xs text-gray-500">{desc}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  )
}
