import { formatPrice } from '../api/catalogue'
import { isListingAvailable } from './listingStatus'

export const DEFAULT_WHATSAPP_NUMBER = '7025211871'

function digits(value) {
  return String(value ?? '').replace(/\D/g, '')
}

export function toWhatsAppNumber(value) {
  const number = digits(value) || DEFAULT_WHATSAPP_NUMBER
  return number.length === 10 ? `91${number}` : number
}

export function pickEnquiryBranch(availability = []) {
  const enquirable = availability.filter((entry) => isListingAvailable(entry))
  if (!enquirable.length) return null
  return enquirable.find((entry) => entry.branchSlug === 'calicut') ?? enquirable[0]
}

export function buildEnquiryHref(item, branch = null) {
  if (!isListingAvailable(item)) return null
  if (branch && !isListingAvailable(branch)) return null

  const detailUrl = `${window.location.origin}/product/${item.productId}`
  const condition =
    item.listingType === 'used'
      ? item.deviceCondition
        ? `Pre Owned (${item.deviceCondition})`
        : 'Pre Owned'
      : item.deviceCondition || item.condition || 'Brand New'
  const lines = [
    "Hi JAF Planet, I'm enquiring about this product:",
    `Brand: ${item.brand}`,
    `Model: ${item.model}`,
    `Product: ${item.name}`,
    item.storage ? `Storage: ${item.storage}` : null,
    item.ram ? `RAM: ${item.ram}` : null,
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


export function buildGeneralWhatsAppHref(number, branchName) {
  const lines = [
    'Hi JAF Planet, I would like to enquire about product availability.',
    branchName ? `Branch: ${branchName}` : null,
    'Please share the details.',
  ].filter(Boolean)
  return `https://wa.me/${toWhatsAppNumber(number)}?text=${encodeURIComponent(lines.join('\n'))}`
}
