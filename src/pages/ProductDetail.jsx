import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  BatteryFull,
  Camera,
  Cpu,
  ExternalLink,
  HardDrive,
  Hash,
  MapPin,
  Maximize2,
  MessageCircle,
  Monitor,
  Palette,
  RefreshCw,
  Share2,
  ShieldCheck,
  Smartphone,
  Truck,
  Wallet,
} from 'lucide-react'
import {
  discountedPricePaise,
  formatPrice,
  getProductDetail,
  realPricePaise,
} from '../api/catalogue'
import ProductImageLightbox from '../components/ProductImageLightbox'
import { optimizedImage } from '../lib/images'
import {
  isListingAvailable,
  listingStatusLabel,
  summarizeListingStatus,
} from '../lib/listingStatus'
import { buildEnquiryHref, pickEnquiryBranch } from '../lib/whatsapp'
import { useSeo } from '../lib/useSeo'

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
  return listing.listingType === 'used' ? 'Pre Owned' : 'Brand New'
}

function listingConditionLabel(listing) {
  if (listing.listingType === 'used') {
    return listing.deviceCondition || listing.condition || 'Pre Owned'
  }
  return listing.deviceCondition || listing.condition || 'Brand New'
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
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewIndex, setPreviewIndex] = useState(0)
  const [shareNotice, setShareNotice] = useState('')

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
  const productStatus = summarizeListingStatus(listings)
  const availableListings = listings.filter((listing) => isListingAvailable(listing))
  const pricedListings = availableListings.length ? availableListings : listings
  const prices = pricedListings.map((listing) => listing.pricePaise).filter(Number.isFinite)
  const lowestPrice = prices.length ? Math.min(...prices) : null
  const sellingPrice = discountedPricePaise(lowestPrice, product?.discount)
  const realPrice = realPricePaise(product?.basePricePaise, sellingPrice, product?.discount)
  const images = [
    ...new Set([
      ...(product?.images || []),
      ...listings.map((listing) => listing.image).filter(Boolean),
    ]),
  ]
  const image = activeImage || images[0] || null

  function openPreview(imageUrl) {
    const foundIndex = images.indexOf(imageUrl)
    setPreviewIndex(foundIndex >= 0 ? foundIndex : 0)
    setPreviewOpen(true)
  }

  function changePreviewIndex(nextIndex) {
    if (!images.length) return
    const normalized = ((nextIndex % images.length) + images.length) % images.length
    setPreviewIndex(normalized)
    setActiveImage(images[normalized])
  }

  async function shareProduct() {
    if (!product) return

    const url = window.location.href
    setShareNotice('')

    if (navigator.share) {
      try {
        await navigator.share({ url })
        return
      } catch (err) {
        if (err?.name === 'AbortError') return
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      setShareNotice('Link copied. Paste it in WhatsApp or any app.')
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer')
    }
  }

  const allAvailability = listings.flatMap((listing) => listing.availability ?? [])
  const topEnquiryBranch = pickEnquiryBranch(allAvailability)
  const topEnquiryListing = topEnquiryBranch
    ? listings.find((listing) =>
        (listing.availability ?? []).some((entry) => entry === topEnquiryBranch)
      )
    : null
  const enquiryHref =
    topEnquiryListing && topEnquiryBranch
      ? buildEnquiryHref(topEnquiryListing, topEnquiryBranch)
      : null

  const storages = uniqueValues(listings.map((listing) => listing.storage))
  const rams = uniqueValues(listings.map((listing) => listing.ram))
  const colours = uniqueValues(listings.map((listing) => listing.colour))
  const types = uniqueValues(listings.map(listingTypeLabel))
  const conditions = uniqueValues(listings.map(listingConditionLabel))
  const batteries = numberValues(listings.map((listing) => listing.batteryHealth))
  const cycles = numberValues(listings.map((listing) => listing.cycleCount))
  const branchContacts = (() => {
    const branches = new Map()

    for (const entry of allAvailability) {
      if (!isListingAvailable(entry) || !entry.branch) continue

      const key = entry.branchSlug || entry.branch
      if (branches.has(key)) continue

      branches.set(key, {
        name: entry.branch,
        locationText: entry.locationText || '',
        locationUrl: entry.locationUrl || '',
      })
    }

    return [...branches.values()].sort((left, right) => left.name.localeCompare(right.name))
  })()

  const specs = [
    { icon: Smartphone, label: 'Brand', value: product?.brand || '�?"' },
    { icon: Cpu, label: 'Model', value: product?.model || '�?"' },
    {
      icon: BadgeCheck,
      label: 'Type',
      value: formatList(types, 'Not currently listed'),
    },
    ...(product?.display ? [{ icon: Monitor, label: 'Display', value: product.display }] : []),
    ...(product?.displayType ? [{ icon: Monitor, label: 'Display type', value: product.displayType }] : []),
    ...(product?.camera ? [{ icon: Camera, label: 'Camera', value: product.camera }] : []),
    { icon: HardDrive, label: 'Storage', value: formatList(storages) },
    ...(rams.length ? [{ icon: Cpu, label: 'RAM', value: formatList(rams) }] : []),
    { icon: Palette, label: 'Colour', value: formatList(colours) },
    { icon: ShieldCheck, label: 'Condition', value: formatList(conditions) },
    { icon: BatteryFull, label: 'Battery health', value: formatPercentRange(batteries) },
    { icon: RefreshCw, label: 'Cycle count', value: formatCycleRange(cycles) },
  ]

  const productUrl = `https://jafplanet.com/product/${id}`
  const productImage = images[0] || 'https://jafplanet.com/logo.png'
  const productSchema = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description:
          product.description ||
          `View ${product.name} availability and pricing at JAF Planet branches.`,
        image: images.length ? images : [productImage],
        sku: product.code || product.id,
        brand: { '@type': 'Brand', name: product.brand || 'JAF Planet' },
        url: productUrl,
        ...(lowestPrice != null
          ? {
              offers: {
                '@type': 'AggregateOffer',
                priceCurrency: 'INR',
                lowPrice: (sellingPrice / 100).toFixed(2),
                ...(prices.length > 1
                  ? {
                      highPrice: (
                        Math.max(...prices.map((p) => discountedPricePaise(p, product.discount))) /
                        100
                      ).toFixed(2),
                    }
                  : {}),
                offerCount: String(prices.length),
                availability:
                  productStatus === 'available'
                    ? 'https://schema.org/InStock'
                    : productStatus === 'reserved'
                      ? 'https://schema.org/LimitedAvailability'
                      : 'https://schema.org/OutOfStock',
                url: productUrl,
              },
            }
          : {}),
      }
    : null

  useSeo({
    title: product ? `${product.name} | JAF Planet` : 'Product | JAF Planet',
    description:
      product?.description ||
      (product
        ? `View ${product.name} availability and pricing at JAF Planet branches.`
        : 'View product details and branch availability at JAF Planet.'),
    canonicalPath: `/product/${id}`,
    image: productImage,
    type: 'product',
    noindex: notFound,
    jsonLd: productSchema,
    jsonLdId: 'product',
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
                  <button
                    type="button"
                    onClick={() => openPreview(image)}
                    className="group h-full w-full cursor-zoom-in"
                    aria-label="Open image preview"
                  >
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
                    <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-full bg-gray-900/75 px-2.5 py-1 text-[11px] font-semibold text-white opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                      <Maximize2 className="h-3 w-3" />
                      Preview
                    </span>
                  </button>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-gray-300">
                    <Smartphone className="h-16 w-16" strokeWidth={1} />
                    <span className="text-xs text-gray-400">No image available</span>
                  </div>
                )}
                <span className="absolute left-4 top-4 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                  {product.brand}
                </span>
                {productStatus !== 'available' && (
                  <span
                    className={`absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-semibold text-white ${
                      productStatus === 'sold' ? 'bg-gray-900' : 'bg-amber-600'
                    }`}
                  >
                    {listingStatusLabel(productStatus)}
                  </span>
                )}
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

              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-2xl font-bold text-red-600">
                  {sellingPrice != null ? `${prices.length > 1 ? 'From ' : ''}${formatPrice(sellingPrice)}` : 'Price on request'}
                </span>
                {realPrice && (
                  <>
                    <span className="text-xs font-medium text-gray-500">Real price</span>
                    <span className="text-sm font-medium text-gray-400 line-through">
                      {formatPrice(realPrice)}
                    </span>
                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700">
                      {formatPrice(product.discount)} off
                    </span>
                  </>
                )}
              </div>

              {product.description && (
                <p className="mt-5 text-sm leading-relaxed text-gray-600">{product.description}</p>
              )}

              {enquiryHref ? (
                <a
                  href={enquiryHref}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Enquire on WhatsApp
                </a>
              ) : (
                <p className="mt-6 rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-600">
                  {productStatus === 'sold'
                    ? 'This product is sold. Enquiries are closed.'
                    : productStatus === 'reserved'
                      ? 'This product is currently booked. Enquiries are closed.'
                      : 'This product is not currently available for enquiry.'}
                </p>
              )}

              <button
                type="button"
                onClick={shareProduct}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-red-200 hover:text-red-700"
              >
                <Share2 className="h-4 w-4" />
                Share
              </button>
              {shareNotice && (
                <p className="mt-2 text-center text-xs text-gray-500" aria-live="polite">
                  {shareNotice}
                </p>
              )}

              {(product.bajajFinanceAvailable || product.deliveryAvailable) && (
                <div className="mt-4 space-y-2">
                  {product.bajajFinanceAvailable && (
                    <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-white p-2.5 shadow-sm">
                      <div className="flex h-12 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-100 bg-white">
                        <img
                          src={`${import.meta.env.BASE_URL}Bajaj%20Finance.jpeg`}
                          alt="Bajaj Finance"
                          width="56"
                          height="48"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-contain p-1"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-gray-900">
                          24 month Bajaj Finance available
                        </p>
                        <p className="mt-0.5 text-xs text-gray-600">
                          Easy EMI on eligible purchases
                        </p>
                      </div>
                      <span className="hidden shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700 sm:inline-flex">
                        <Wallet className="h-3.5 w-3.5" />
                        EMI
                      </span>
                    </div>
                  )}
                  {product.deliveryAvailable && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                      <Truck className="h-3.5 w-3.5" />
                      Delivery available
                    </span>
                  )}
                </div>
              )}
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

            {branchContacts.length > 0 && (
              <div className="mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Available at</h3>
                  </div>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {branchContacts.map((branch) => (
                    <div
                      key={branch.name}
                      className="rounded-xl border border-gray-100 bg-gray-50 px-3 py-3"
                    >
                      <p className="flex min-w-0 items-center gap-2 text-sm font-semibold text-gray-900">
                        <MapPin className="h-4 w-4 shrink-0 text-red-600" />
                        <span className="truncate">{branch.name}</span>
                      </p>
                      {branch.locationText && (
                        <p className="mt-1 pl-6 text-xs leading-relaxed text-gray-600">
                          {branch.locationText}
                        </p>
                      )}
                      {branch.locationUrl ? (
                        <a
                          href={branch.locationUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 pl-6 text-xs font-semibold text-red-600 hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View on Google Maps
                        </a>
                      ) : (
                        <p className="mt-2 pl-6 text-xs text-gray-500">
                          Location link not added
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {specs.map((spec) => (
                <SpecTile key={spec.label} {...spec} />
              ))}
            </div>
          </div>

        </>
      ) : null}

      {previewOpen && (
        <ProductImageLightbox
          images={images}
          index={previewIndex}
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          onIndexChange={changePreviewIndex}
          productName={product?.name || product?.model || 'Product'}
        />
      )}
    </section>
  )
}
