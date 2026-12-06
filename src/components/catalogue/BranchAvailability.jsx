import { MapPin } from 'lucide-react'
import { formatPrice } from '../../api/catalogue'
import { listingStatus, listingStatusLabel } from '../../lib/listingStatus'

export default function BranchAvailability({ availability = [] }) {
  if (!availability.length) {
    return <p className="mt-2 text-[11px] text-gray-500">Currently unavailable</p>
  }

  const distinctPrices = new Set(availability.map((entry) => entry.pricePaise))
  const showPrices = distinctPrices.size > 1

  return (
    <div className="mt-2 space-y-1">
      {availability.map((entry) => {
        const status = listingStatus(entry)
        return (
          <div
            key={entry.branchSlug}
            className="flex items-center justify-between gap-2 text-[11px] text-gray-600"
          >
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-red-500" />
              {entry.branch}
            </span>
            <span className="inline-flex items-center gap-1.5">
              {status !== 'available' && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold text-white ${
                    status === 'sold' ? 'bg-gray-900' : 'bg-amber-600'
                  }`}
                >
                  {listingStatusLabel(entry)}
                </span>
              )}
              {showPrices && (
                <span className="font-semibold text-gray-800">{formatPrice(entry.pricePaise)}</span>
              )}
            </span>
          </div>
        )
      })}
    </div>
  )
}
