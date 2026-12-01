const API_BASE = '/api'

export async function getProducts() {
  const res = await fetch(`${API_BASE}/products`)
  if (!res.ok) throw new Error('Failed to load products')
  return res.json()
}

export async function getProductById(id) {
  const res = await fetch(`${API_BASE}/products/${id}`)
  if (!res.ok) throw new Error('Failed to load product')
  return res.json()
}

export async function getProductByCode(code) {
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
