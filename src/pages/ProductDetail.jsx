import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  MessageCircle,
  HardDrive,
  Palette,
  ShieldCheck,
  BatteryFull,
  Smartphone,
} from 'lucide-react'
import { getProductByCode, getCachedProductByCode, formatPrice } from '../api/products'

const WHATSAPP_NUMBER = '917025211871'

export default function ProductDetail() {
  const { code } = useParams()
  return <ProductDetailView key={code} code={code} />
}

function ProductDetailView({ code }) {
  const [product, setProduct] = useState(() => getCachedProductByCode(code))
  const [loading, setLoading] = useState(() => getCachedProductByCode(code) == null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (getCachedProductByCode(code)) return
    let active = true
    getProductByCode(code)
      .then((data) => active && setProduct(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [code])

  const detailUrl = `${window.location.origin}/iphone/${code}`

  const enquiryLink = (p) =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Hi JAF Planet, I'm interested in this phone:\n` +
        `${p.name} - ${p.storage}, ${p.color}\n` +
        `Condition: ${p.condition} (Battery ${p.batteryHealth}%)\n` +
        `Price: ${formatPrice(p.price)}\n` +
        `Code: ${p.code}\n` +
        `${detailUrl}\n` +
        `Please share more details.`
    )}`

  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-10">
      <Link
        to="/iphone"
        className="inline-flex items-center gap-1 text-sm font-semibold text-purple-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to iPhones
      </Link>

      {loading ? (
        <p className="mt-10 text-sm text-gray-500">Loading product...</p>
      ) : error ? (
        <div className="mt-10 rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <p className="text-lg font-semibold text-gray-900">{error}</p>
          <p className="mt-1 text-sm text-gray-600">
            This phone may have been removed or the code is incorrect.
          </p>
          <Link
            to="/iphone"
            className="mt-4 inline-block rounded-full bg-purple-600 px-5 py-2 text-sm font-semibold text-white hover:bg-purple-700"
          >
            View all iPhones
          </Link>
        </div>
      ) : product ? (
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          {/* IMAGE */}
          <div className="relative flex h-72 items-center justify-center overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm sm:h-96">
            {product.image || product.images?.[0] ? (
              <img
                src={product.image || product.images[0]}
                alt={product.name}
                decoding="async"
                className="h-full w-full object-contain p-6"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-300">
                <Smartphone className="h-16 w-16" strokeWidth={1} />
                <span className="text-xs text-gray-400">Image coming soon</span>
              </div>
            )}
            {product.tag && (
              <span className="absolute left-4 top-4 rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
                {product.tag}
              </span>
            )}
          </div>

          {/* DETAILS */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
                Code: {product.code}
              </span>
              <span className="text-xs font-medium text-gray-500">{product.series}</span>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold text-gray-900 sm:text-4xl">{product.name}</h1>
            <p className="mt-2 text-2xl font-bold text-purple-600">{formatPrice(product.price)}</p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white p-3">
                <HardDrive className="h-5 w-5 shrink-0 text-purple-600" />
                <div>
                  <p className="text-xs text-gray-500">Storage</p>
                  <p className="text-sm font-semibold text-gray-900">{product.storage}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white p-3">
                <Palette className="h-5 w-5 shrink-0 text-purple-600" />
                <div>
                  <p className="text-xs text-gray-500">Color</p>
                  <p className="text-sm font-semibold text-gray-900">{product.color}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white p-3">
                <ShieldCheck className="h-5 w-5 shrink-0 text-purple-600" />
                <div>
                  <p className="text-xs text-gray-500">Condition</p>
                  <p className="text-sm font-semibold text-gray-900">{product.condition}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white p-3">
                <BatteryFull className="h-5 w-5 shrink-0 text-purple-600" />
                <div>
                  <p className="text-xs text-gray-500">Battery Health</p>
                  <p className="text-sm font-semibold text-gray-900">{product.batteryHealth}%</p>
                </div>
              </div>
            </div>

            {product.description && (
              <p className="mt-5 text-sm leading-relaxed text-gray-600">{product.description}</p>
            )}

            <a
              href={enquiryLink(product)}
              target="_blank"
              rel="noreferrer"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-200 transition hover:bg-purple-700"
            >
              <MessageCircle className="h-4 w-4" />
              Enquire on WhatsApp
            </a>
            <p className="mt-3 text-center text-xs text-gray-400">
              The link to this page is included in your WhatsApp message.
            </p>
          </div>
        </div>
      ) : null}
    </section>
  )
}
