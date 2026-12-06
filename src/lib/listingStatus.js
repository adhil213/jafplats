const STATUS_LABELS = {
  available: 'Available',
  reserved: 'Booked',
  booked: 'Booked',
  sold: 'Sold',
  transferring: 'Not available',
  not_available: 'Not available',
}

export function listingStatus(value) {
  const status = typeof value === 'string' ? value : value?.status
  if (status === 'sold') return 'sold'
  if (status === 'reserved' || status === 'booked') return 'reserved'
  if (status === 'transferring' || status === 'not_available') return 'transferring'
  return 'available'
}

export function isListingAvailable(value) {
  return listingStatus(value) === 'available'
}

export function listingStatusLabel(value) {
  return STATUS_LABELS[listingStatus(value)] ?? 'Available'
}

export function summarizeListingStatus(listings = []) {
  const statuses = listings.map((listing) => listingStatus(listing))
  if (statuses.includes('available')) return 'available'
  if (statuses.includes('reserved')) return 'reserved'
  if (statuses.includes('transferring')) return 'transferring'
  if (statuses.includes('sold')) return 'sold'
  return 'available'
}
