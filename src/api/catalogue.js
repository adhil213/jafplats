const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim()

function isLocalHost(hostname) {
  if (['localhost', '127.0.0.1', '::1'].includes(hostname)) return true
  if (/^192\.168\./.test(hostname)) return true
  if (/^10\./.test(hostname)) return true
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(hostname)) return true
  return false
}

function resolveApiBase(configured) {
  const fallback = '/api'
  const base = String(configured ?? '').trim().replace(/\/+$/, '') || fallback
  if (typeof window === 'undefined') return base

  try {
    const url = new URL(base, window.location.origin)
    const isExternal = url.origin !== window.location.origin
    // On deployed hosts use same-origin /api. Put a reverse proxy/rewrite in front
    // (Vercel vercel.json or Render Static rewrites) so cookies stay first-party.
    if (isExternal && !isLocalHost(window.location.hostname)) return fallback
  } catch {
    return fallback
  }

  return base
}

const API_BASE = resolveApiBase(configuredApiBase)

export function apiUrl(path) {
  return `${API_BASE}${path}`
}

const priceFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function buildQuery(params) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value))
    }
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

export async function getCatalogue(params = {}, { signal } = {}) {
  const res = await fetch(apiUrl(`/products${buildQuery(params)}`), { signal })
  if (!res.ok) throw new Error('Failed to load products')
  const data = await res.json()
  if (!data || !Array.isArray(data.items)) {
    throw new Error('Catalogue API returned an unexpected response')
  }
  return data
}

export async function getPublicBranches({ signal } = {}) {
  const res = await fetch(apiUrl('/branches'), { signal })
  if (!res.ok) throw new Error('Failed to load branches')
  const data = await res.json()
  if (!data || !Array.isArray(data.items)) {
    throw new Error('Branches API returned an unexpected response')
  }
  return data.items
}

export async function getFeaturedProducts({ signal } = {}) {
  const res = await fetch(apiUrl('/featured-products'), { signal })
  if (!res.ok) throw new Error('Failed to load featured products')
  const data = await res.json()
  if (!data || !Array.isArray(data.items)) {
    throw new Error('Featured products API returned an unexpected response')
  }
  return data.items
}

export async function getProductDetail(id, { signal } = {}) {
  const res = await fetch(apiUrl(`/products/${encodeURIComponent(id)}`), { signal })
  if (res.status === 404) return null
  if (!res.ok) throw new Error('Failed to load product')
  return res.json()
}

export function formatPrice(paise) {
  if (paise == null) return ''
  return priceFormatter.format(paise / 100)
}

export function discountedPricePaise(pricePaise, discountPaise) {
  if (!Number.isFinite(pricePaise) || !Number.isFinite(discountPaise) || discountPaise <= 0) {
    return pricePaise
  }

  return Math.max(0, pricePaise - discountPaise)
}

export function realPricePaise(basePricePaise, pricePaise, discountPaise) {
  if (
    !Number.isFinite(basePricePaise) ||
    basePricePaise <= 0 ||
    !Number.isFinite(pricePaise) ||
    !Number.isFinite(discountPaise) ||
    discountPaise <= 0 ||
    basePricePaise <= pricePaise
  ) {
    return null
  }

  return basePricePaise
}
