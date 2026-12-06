const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim()
const API_BASE = (configuredApiBase || '/api').replace(/\/+$/, '')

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
