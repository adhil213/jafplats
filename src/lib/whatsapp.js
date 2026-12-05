import { formatPrice } from '../api/catalogue'

export const DEFAULT_WHATSAPP_NUMBER = '7025211871'

function digits(value) {
  return String(value ?? '').replace(/\D/g, '')
}

export function toWhatsAppNumber(value) {
  const number = digits(value) || DEFAULT_WHATSAPP_NUMBER
  return number.length === 10 ? `91${number}` : number
}

export function pickEnquiryBranch(availability = []) {
  if (!availability.length) return null
  return availability.find((entry) => entry.branchSlug === 'calicut') ?? availability[0]
}

export function buildEnquiryHref(item, branch = null) {
  const detailUrl = `${window.location.origin}/product/${item.productId}`
  const condition =
    item.listingType === 'used'
      ? item.deviceCondition
        ? `Pre-owned (${item.deviceCondition})`
        : 'Pre-owned'
      : item.deviceCondition || item.condition
  const lines = [
    "Hi JAF Planet, I'm enquiring about this product:",
    `Brand: ${item.brand}`,
    `Model: ${item.model}`,
    `Product: ${item.name}`,
    item.storage ? `Storage: ${item.storage}` : null,
    item.colour ? `Colour: ${item.colour}` : null,
    `Condition: ${condition}`,
    item.batteryHealth != null ? `Battery health: ${item.batteryHealth}%` : null,
    item.cycleCount != null ? `Cycle count: ${item.cycleCount}` : null,
    `Price: ${formatPrice(item.pricePaise)}`,
    branch?.branch ? `Branch: ${branch.branch}` : null,
    `Detail page: ${detailUrl}`,
    'Please share availability and the final price.',
  ].filter(Boolean)

  return `https://wa.me/${toWhatsAppNumber(branch?.whatsappNumber)}?text=${encodeURIComponent(
    lines.join('\n')
  )}`
}
