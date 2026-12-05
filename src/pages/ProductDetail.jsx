import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  BatteryFull,
  Cpu,
  HardDrive,
  Hash,
  MapPin,
  MessageCircle,
  Palette,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { formatPrice, getProductDetail } from '../api/catalogue'
import { optimizedImage } from '../lib/images'
import { buildEnquiryHref, pickEnquiryBranch } from '../lib/whatsapp'
import { useSeo } from '../lib/useSeo'
import BranchAvailability from '../components/catalogue/BranchAvailability'

function uniqueValues(values) {
  return [...new Set(values.filter((value) => value != null && value !== ''))]
}

function numberValues(values) {
  return values.filter((value) => Number.isFinite(value))
}

function formatList(values, fallback = 'Not reported') {
  return values.length ? values.join(' · ') : fallback
}

function formatPercentRange(values) {
  if (!values.length) return 'Not reported'
  const min = Math.min(...values)
  const max = Math.max(...values)
  return min === max ? `${min}%` : `${min}% – ${max}%`
}

function formatCycleRange(values) {
  if (!values.length) return 'Not reported'
  const min = Math.min(...values)
  const max = Math.max(...values)
  if (min === max) return `${min} cycle${min === 1 ? '' : 's'}`
  return `${min} – ${max} cycles`
}

function listingTypeLabel(listing) {
  return listing.listingType === 'used' ? 'Pre-owned' : 'New'
}

function listingConditionLabel(listing) {
  if (listing.listingType === 'used') {
    return listing.deviceCondition || listing.condition || 'Pre-owned'
  }
  return listing.deviceCondition || listing.condition || 'Brand new'
}

function SpecTile({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:border-red-100 hover:shadow-md">
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600">
        <Icon className="h-4 w-4" />
      </span>
      <p className="mt-3 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-gray-900">
        {value}
      </p>
    </div>
  )
}

function ListingSpec({ label, value }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </dt>
      <dd className="mt-0.5 text-xs font-semibold text-gray-900">{value}</dd>
    </div>
  )
}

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

  const storages = uniqueValues(listings.map((listing) => listing.storage))
  const colours = uniqueValues(listings.map((listing) => listing.colour))
  const types = uniqueValues(listings.map(listingTypeLabel))
  const conditions = uniqueValues(listings.map(listingConditionLabel))
  const batteries = numberValues(listings.map((listing) => listing.batteryHealth))
  const cycles = numberValues(listings.map((listing) => listing.cycleCount))
  const branches = uniqueValues(allAvailability.map((entry) => entry.branch))

  const specs = [
    { icon: Smartphone, label: 'Brand', value: product?.brand || '—' },
    { icon: Cpu, label: 'Model', value: product?.model || '—' },
    {
      icon: BadgeCheck,
      label: 'Type',
      value: formatList(types, 'Not currently listed'),
    },
    { icon: HardDrive, label: 'Storage', value: formatList(storages) },
    { icon: Palette, label: 'Colour', value: formatList(colours) },
    { icon: ShieldCheck, label: 'Condition', value: formatList(conditions) },
    { icon: BatteryFull, label: 'Battery health', value: formatPercentRange(batteries) },
    { icon: RefreshCw, label: 'Cycle count', value: formatCycleRange(cycles) },
    {
      icon: MapPin,
      label: 'Availability',
      value: branches.length
        ? `${branches.length} branch${branches.length === 1 ? '' : 'es'}`
        : 'Not currently available',
    },
  ]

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
        className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 hover:underline"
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
            className="mt-4 inline-block rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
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
            className="mt-4 inline-block rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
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
                <span className="absolute left-4 top-4 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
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
                          ? 'border-red-500 ring-2 ring-red-100'
                          : 'border-gray-100 hover:border-red-300'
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

              <p className="mt-3 text-2xl font-bold text-red-600">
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
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Enquire on WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="mt-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-gray-900">
                  Phone specifications
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  All available details for this phone, at a glance.
                </p>
              </div>
              {product.code && (
                <span className="inline-flex w-fit items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-[11px] font-semibold text-gray-600">
                  <Hash className="h-3 w-3" />
                  {product.code}
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {specs.map((spec) => (
                <SpecTile key={spec.label} {...spec} />
              ))}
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
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {listingTypeLabel(listing)}
                        </span>
                        <p className="mt-2 text-base font-bold text-gray-900">
                          {listing.storage || 'Standard storage'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {listing.colour || 'Colour not specified'}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-bold text-gray-900">
                        {formatPrice(listing.pricePaise)}
                      </p>
                    </div>

                    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl bg-gray-50/80 p-3">
                      <ListingSpec label="Condition" value={listingConditionLabel(listing)} />
                      <ListingSpec
                        label="Battery health"
                        value={
                          listing.batteryHealth != null
                            ? `${listing.batteryHealth}%`
                            : 'Not reported'
                        }
                      />
                      <ListingSpec
                        label="Cycle count"
                        value={
                          listing.cycleCount != null
                            ? `${listing.cycleCount} cycle${listing.cycleCount === 1 ? '' : 's'}`
                            : 'Not reported'
                        }
                      />
                      <ListingSpec
                        label="Availability"
                        value={`${listing.availability?.length || 0} branch${
                          (listing.availability?.length || 0) === 1 ? '' : 'es'
                        }`}
                      />
                    </dl>

                      <div className="mt-3 border-t border-gray-100 pt-2">
                        <BranchAvailability availability={listing.availability} />
                      </div>

                      <a
                        href={buildEnquiryHref(listing, enquiryBranch)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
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
