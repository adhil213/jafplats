import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BatteryFull,
  HardDrive,
  MessageCircle,
  Palette,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { formatPrice, getProductDetail } from '../api/catalogue'
import { optimizedImage } from '../lib/images'
import { buildEnquiryHref, pickEnquiryBranch } from '../lib/whatsapp'
import { useSeo } from '../lib/useSeo'
import BranchAvailability from '../components/catalogue/BranchAvailability'

export default function ProductDetail() {
  const { id } = useParams()
  return <ProductDetailView key={id} id={id} />
}

function ProductDetailView({ id }) {
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')
  const [activeImage, setActiveImage] = useState('')

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    getProductDetail(id, { signal: controller.signal })
      .then((result) => {
        if (!active) return
        if (result) setDetail(result)
        else setNotFound(true)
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
  }, [id])

  const product = detail?.product
  const listings = detail?.listings ?? []
  const prices = listings.map((listing) => listing.pricePaise).filter(Number.isFinite)
  const lowestPrice = prices.length ? Math.min(...prices) : null
  const images = [
    ...new Set([
      ...(product?.images || []),
      ...listings.map((listing) => listing.image).filter(Boolean),
    ]),
  ]
  const image = activeImage || images[0] || null
  const allAvailability = listings.flatMap((listing) => listing.availability ?? [])
  const topEnquiryBranch = pickEnquiryBranch(allAvailability)
  const topEnquiryListing =
    listings.find((listing) =>
      (listing.availability ?? []).some((entry) => entry === topEnquiryBranch)
    ) ?? listings[0]

  useSeo({
    title: product ? `${product.name} | JAF Planet` : 'Product | JAF Planet',
    description:
      product?.description ||
      (product
        ? `View ${product.name} availability and pricing at JAF Planet branches.`
        : 'View product details and branch availability at JAF Planet.'),
    canonicalPath: window.location.pathname,
  })

  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-10">
      <Link
        to="/products"
        className="inline-flex items-center gap-1 text-sm font-semibold text-purple-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to products
      </Link>

      {loading ? (
        <p className="mt-10 text-sm text-gray-500">Loading product...</p>
      ) : error ? (
        <div className="mt-10 rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <p className="text-lg font-semibold text-gray-900">Could not load product</p>
          <p className="mt-1 text-sm text-gray-600">Please try again in a moment.</p>
          <Link
            to="/products"
            className="mt-4 inline-block rounded-full bg-purple-600 px-5 py-2 text-sm font-semibold text-white hover:bg-purple-700"
          >
            View all products
          </Link>
        </div>
      ) : notFound ? (
        <div className="mt-10 rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <p className="text-lg font-semibold text-gray-900">Product not found</p>
          <p className="mt-1 text-sm text-gray-600">
            This product may have been removed or the link is incorrect.
          </p>
          <Link
            to="/products"
            className="mt-4 inline-block rounded-full bg-purple-600 px-5 py-2 text-sm font-semibold text-white hover:bg-purple-700"
          >
            View all products
          </Link>
        </div>
      ) : product ? (
        <>
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            <div>
              <div className="relative flex h-72 items-center justify-center overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm sm:h-96">
                {image ? (
                  <img
                    src={optimizedImage(image, { width: 960 })}
                    alt={product.name}
                    decoding="async"
                    fetchPriority="high"
                    width="960"
                    height="960"
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="h-full w-full object-contain p-6"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-gray-300">
                    <Smartphone className="h-16 w-16" strokeWidth={1} />
                    <span className="text-xs text-gray-400">No image available</span>
                  </div>
                )}
                <span className="absolute left-4 top-4 rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
                  {product.brand}
                </span>
              </div>

              {images.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {images.map((imageUrl) => (
                    <button
                      key={imageUrl}
                      type="button"
                      onClick={() => setActiveImage(imageUrl)}
                      className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-white transition ${
                        image === imageUrl
                          ? 'border-purple-500 ring-2 ring-purple-100'
                          : 'border-gray-100 hover:border-purple-300'
                      }`}
                      aria-label="View product image"
                    >
                      <img
                        src={optimizedImage(imageUrl, { width: 160 })}
                        alt={`${product.name} preview`}
                        loading="lazy"
                        decoding="async"
                        width="160"
                        height="160"
                        className="h-full w-full object-contain p-1"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                {product.model}
              </h1>
              <p className="mt-1 text-sm text-gray-500">{product.name}</p>

              <p className="mt-3 text-2xl font-bold text-purple-600">
                {lowestPrice != null ? `${prices.length > 1 ? 'From ' : ''}${formatPrice(lowestPrice)}` : 'Price on request'}
              </p>

              {product.description && (
                <p className="mt-5 text-sm leading-relaxed text-gray-600">{product.description}</p>
              )}

              <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Available options
                </p>
                <p className="mt-1 text-sm text-gray-700">
                  {listings.length
                    ? `${listings.length} configuration${listings.length > 1 ? 's' : ''} available`
                    : 'Currently unavailable'}
                </p>
                {topEnquiryListing && topEnquiryBranch && (
                  <a
                    href={buildEnquiryHref(topEnquiryListing, topEnquiryBranch)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-purple-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Enquire on WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="mt-10">
            <h2 className="text-xl font-extrabold text-gray-900">Choose an option</h2>
            <p className="mt-1 text-sm text-gray-600">
              Prices and availability are shown per configuration and branch.
            </p>

            {listings.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-gray-100 bg-white p-6 text-sm text-gray-600 shadow-sm">
                This product is not currently available at any active branch.
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {listings.map((listing) => {
                  const enquiryBranch = pickEnquiryBranch(listing.availability)

                  return (
                    <div
                      key={listing.id}
                      className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
                    >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            listing.listingType === 'used'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-purple-100 text-purple-700'
                          }`}
                        >
                          {listing.condition}
                        </span>
                        <p className="mt-2 text-sm font-bold text-gray-900">
                          {[listing.storage, listing.colour].filter(Boolean).join(' · ')}
                        </p>
                        {listing.listingType === 'used' && listing.deviceCondition && (
                          <p className="text-xs text-gray-500">{listing.deviceCondition}</p>
                        )}
                      </div>
                      <p className="shrink-0 text-sm font-bold text-gray-900">
                        {formatPrice(listing.pricePaise)}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-600">
                      {listing.storage && (
                        <span className="inline-flex items-center gap-1">
                          <HardDrive className="h-3.5 w-3.5 text-purple-600" />
                          {listing.storage}
                        </span>
                      )}
                      {listing.colour && (
                        <span className="inline-flex items-center gap-1">
                          <Palette className="h-3.5 w-3.5 text-purple-600" />
                          {listing.colour}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5 text-purple-600" />
                        {listing.condition}
                      </span>
                      {listing.batteryHealth != null && (
                        <span className="inline-flex items-center gap-1">
                          <BatteryFull className="h-3.5 w-3.5 text-purple-600" />
                          Battery {listing.batteryHealth}%
                        </span>
                      )}
                    </div>

                      <div className="mt-3 border-t border-gray-100 pt-2">
                        <BranchAvailability availability={listing.availability} />
                      </div>

                      <a
                        href={buildEnquiryHref(listing, enquiryBranch)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-purple-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-purple-700"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Enquire on WhatsApp
                      </a>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : null}
    </section>
  )
}
