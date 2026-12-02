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
  const lines = [
    "Hi JAF Planet, I'm enquiring about this product:",
    `Brand: ${item.brand}`,
    `Model: ${item.model}`,
    `Product: ${item.name}`,
    item.storage ? `Storage: ${item.storage}` : null,
    item.colour ? `Colour: ${item.colour}` : null,
    `Condition: ${item.condition}${item.deviceCondition ? ` (${item.deviceCondition})` : ''}`,
    item.batteryHealth != null ? `Battery health: ${item.batteryHealth}%` : null,
    `Price: ${formatPrice(item.pricePaise)}`,
    item.code ? `Code: ${item.code}` : 'Code: N/A',
    branch?.branch ? `Branch: ${branch.branch}` : null,
    `Detail page: ${detailUrl}`,
    'Please share availability and the final price.',
  ].filter(Boolean)

  return `https://wa.me/${toWhatsAppNumber(branch?.whatsappNumber)}?text=${encodeURIComponent(
    lines.join('\n')
  )}`
}
