import { useNavigate } from 'react-router-dom'
import { BatteryFull, MessageCircle, Smartphone } from 'lucide-react'
import { discountedPricePaise, formatPrice, realPricePaise } from '../../api/catalogue'
import { optimizedImage } from '../../lib/images'
import { listingStatus, listingStatusLabel } from '../../lib/listingStatus'
import { buildEnquiryHref, pickEnquiryBranch } from '../../lib/whatsapp'
import BranchAvailability from './BranchAvailability'

export default function ProductCard({ item }) {
  const navigate = useNavigate()
  const isUsed = item.listingType === 'used'
  const availability = item.availability ?? []
  const status = listingStatus(item)
  const enquiryBranch = pickEnquiryBranch(availability)
  const enquiryHref = enquiryBranch ? buildEnquiryHref(item, enquiryBranch) : null
  const distinctPrices = new Set(availability.map((entry) => entry.pricePaise))
  const showFrom = distinctPrices.size > 1
  const sellingPrice = discountedPricePaise(item.pricePaise, item.discount)
  const realPrice = realPricePaise(item.basePricePaise, sellingPrice, item.discount)
  const closedLabel =
    status === 'sold'
      ? 'Sold — enquiry unavailable'
      : status === 'reserved'
        ? 'Booked — enquiry unavailable'
        : 'Currently unavailable'

  function openDetail() {
    navigate(`/product/${item.productId}`)
  }

  function handleKeyDown(event) {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openDetail()
    }
  }

  return (
    <article
      onClick={openDetail}
      onKeyDown={handleKeyDown}
      role="link"
      tabIndex={0}
      aria-label={`View ${item.brand} ${item.model} details`}
      className="flex h-full cursor-pointer flex-col rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition hover:shadow-md"
    >
      <div className="relative h-36 w-full overflow-hidden rounded-xl bg-gray-100 sm:h-44">
        {item.image ? (
          <img
            src={optimizedImage(item.image, { width: 480 })}
            alt={`${item.brand} ${item.model}`}
            loading="lazy"
            decoding="async"
            width="480"
            height="480"
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className={`h-full w-full object-contain ${status === 'sold' ? 'opacity-70' : ''}`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-300">
            <Smartphone className="h-12 w-12" strokeWidth={1} />
          </div>
        )}
        <span
          className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            isUsed ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {isUsed ? 'Pre Owned' : 'Brand New'}
        </span>
        {status !== 'available' && (
          <span
            className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white ${
              status === 'sold' ? 'bg-gray-900' : 'bg-amber-600'
            }`}
          >
            {listingStatusLabel(item)}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-red-600">
          {item.brand}
        </p>
        <h3 className="text-sm font-bold text-gray-900">{item.model}</h3>
        <p className="text-xs text-gray-500">
          {[item.storage, item.colour].filter(Boolean).join(' · ')}
        </p>

        {isUsed && item.deviceCondition && (
          <p className="text-xs text-gray-500">{item.deviceCondition}</p>
        )}
        {isUsed && item.batteryHealth != null && (
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-gray-600">
            <BatteryFull className="h-3.5 w-3.5 text-red-600" />
            Battery {item.batteryHealth}%
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-bold text-gray-900">
            {showFrom ? 'From ' : ''}
            {formatPrice(sellingPrice)}
          </span>
          {realPrice && (
            <>
              <span className="text-[11px] text-gray-400 line-through">
                {formatPrice(realPrice)}
              </span>
              <span className="rounded-full bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                {formatPrice(item.discount)} off
              </span>
            </>
          )}
        </div>

        <BranchAvailability availability={availability} />

        <div className="mt-auto pt-3">
          {enquiryHref ? (
            <a
              href={enquiryHref}
              target="_blank"
              rel="noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Enquire Now
            </a>
          ) : (
            <div
              onClick={(event) => event.stopPropagation()}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-500"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {closedLabel}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
