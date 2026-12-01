const API_BASE = '/api'

let productsCache = null
let productsRequest = null

export function getCachedProducts() {
  return productsCache
}

export function getCachedProductByCode(code) {
  if (!productsCache) return null
  return productsCache.find((p) => p.code === code) || null
}

export function getProducts() {
  if (productsCache) return Promise.resolve(productsCache)
  if (productsRequest) return productsRequest

  productsRequest = fetch(`${API_BASE}/products`)
    .then((res) => {
      if (!res.ok) throw new Error('Failed to load products')
      return res.json()
    })
    .then((data) => {
      productsCache = data
      productsRequest = null
      return data
    })
    .catch((err) => {
      productsRequest = null
      throw err
    })

  return productsRequest
}

export async function getProductById(id) {
  if (productsCache) {
    const found = productsCache.find((p) => String(p.id) === String(id))
    if (found) return found
  }
  const res = await fetch(`${API_BASE}/products/${id}`)
  if (!res.ok) throw new Error('Failed to load product')
  return res.json()
}

export async function getProductByCode(code) {
  const cached = getCachedProductByCode(code)
  if (cached) return cached

  const res = await fetch(`${API_BASE}/products?code=${encodeURIComponent(code)}`)
  if (!res.ok) throw new Error('Failed to load product')
  const list = await res.json()
  if (!list.length) throw new Error('Product not found')
  return list[0]
}

export function formatPrice(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}
