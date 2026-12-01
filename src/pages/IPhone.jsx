import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, MessageCircle } from 'lucide-react'
import { getProducts, getCachedProducts, formatPrice } from '../api/products'

const WHATSAPP_NUMBER = '917025211871'

const seriesList = ['All', '17 Series', '16 Series', '15 Series', '14 Series']

export default function IPhone() {
  const [products, setProducts] = useState(() => getCachedProducts() ?? [])
  const [loading, setLoading] = useState(() => getCachedProducts() == null)
  const [error, setError] = useState('')
  const [series, setSeries] = useState('All')
  const [sort, setSort] = useState('default')
  const [query, setQuery] = useState('')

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

  const list = useMemo(() => {
    let items = products.filter(
      (p) =>
        (series === 'All' || p.series === series) &&
        p.name.toLowerCase().includes(query.trim().toLowerCase())
    )
    if (sort === 'low') items = [...items].sort((a, b) => a.price - b.price)
    if (sort === 'high') items = [...items].sort((a, b) => b.price - a.price)
    return items
  }, [products, series, sort, query])

  const enquiryLink = (p) =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Hi JAF Planet, I'm interested in this phone:\n` +
        `${p.name} - ${p.storage}, ${p.color}\n` +
        `Condition: ${p.condition} (Battery ${p.batteryHealth}%)\n` +
        `Price: ${formatPrice(p.price)}\n` +
        `Code: ${p.code}\n` +
        `${window.location.origin}/iphone/${p.code}\n` +
        `Please share more details.`
    )}`

  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-10">
      {/* Heading */}
      <p className="text-xs font-semibold text-purple-600">iPhone</p>
      <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
        All iPhones <span className="text-purple-600">({list.length})</span>
      </h1>
      <p className="mt-1 text-sm text-gray-600">
        Genuine Apple iPhones at transparent prices. Enquire on WhatsApp for today's best offer.
      </p>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {seriesList.map((s) => (
            <button
              key={s}
              onClick={() => setSeries(s)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                series === s
                  ? 'border-purple-600 bg-purple-600 text-white shadow-md shadow-purple-200'
                  : 'border-gray-200 bg-white text-gray-800 hover:border-purple-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex w-full items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 sm:flex-1 lg:w-60 lg:flex-none">
            <Search className="h-4 w-4 shrink-0 text-gray-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search iPhone"
              className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-800 outline-none focus:border-purple-400 sm:w-auto"
          >
            <option value="default">Sort: Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <p className="mt-10 text-sm text-gray-500">Loading iPhones...</p>
      ) : error ? (
        <p className="mt-10 text-sm text-red-500">{error}. Make sure the JSON server is running.</p>
      ) : list.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-lg font-semibold text-gray-900">No iPhones found</p>
          <p className="mt-1 text-sm text-gray-600">Try another series or clear your search.</p>
          <button
            onClick={() => {
              setSeries('All')
              setQuery('')
            }}
            className="mt-4 rounded-full bg-purple-600 px-5 py-2 text-sm font-semibold text-white hover:bg-purple-700"
          >
            Show all iPhones
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {list.map((p) => (
            <div
              key={p.code}
              className="flex flex-col rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition hover:shadow-md"
            >
              <Link to={`/iphone/${p.code}`} className="block">
                {/* PRODUCT IMAGE PLACEHOLDER */}
                <div className="relative h-40 w-full overflow-hidden rounded-xl bg-gray-200 sm:h-52">
                  {p.image && (
                    <img
                      src={p.image}
                      alt={p.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  )}
                  {p.tag && (
                    <span className="absolute left-2 top-2 rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-semibold text-purple-700 sm:px-3 sm:text-xs">
                      {p.tag}
                    </span>
                  )}
                  <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-gray-700">
                    {p.code}
                  </span>
                </div>
              </Link>

              <Link to={`/iphone/${p.code}`} className="mt-2 block sm:mt-3">
                <h3 className="text-xs font-bold text-gray-900 hover:text-purple-600 sm:text-sm">{p.name}</h3>
              </Link>
              <p className="text-[11px] text-gray-500 sm:text-xs">
                {p.storage} · {p.condition}
              </p>
              <p className="text-[11px] text-gray-500 sm:text-xs">
                From <span className="font-semibold text-gray-800">{formatPrice(p.price)}</span>
              </p>

              <a
                href={enquiryLink(p)}
                target="_blank"
                rel="noreferrer"
                className="mt-2 flex items-center justify-center gap-1.5 rounded-full bg-purple-600 px-3 py-2 text-[11px] font-semibold text-white shadow-md shadow-purple-200 transition hover:bg-purple-700 sm:mt-3 sm:gap-2 sm:px-4 sm:text-xs"
              >
                <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Enquire Now
              </a>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
