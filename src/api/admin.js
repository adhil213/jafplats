import { apiUrl } from './catalogue'

const ADMIN_CSRF_STORAGE_KEY = 'jaf-admin-csrf-v1'
let adminCsrfToken = ''

function readStoredAdminCsrfToken() {
  try {
    return sessionStorage.getItem(ADMIN_CSRF_STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

function writeStoredAdminCsrfToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(ADMIN_CSRF_STORAGE_KEY, token)
    } else {
      sessionStorage.removeItem(ADMIN_CSRF_STORAGE_KEY)
    }
  } catch {
    return
  }
}

adminCsrfToken = readStoredAdminCsrfToken()

export function setAdminCsrfToken(token) {
  adminCsrfToken = typeof token === 'string' ? token : ''
  writeStoredAdminCsrfToken(adminCsrfToken)
}

function notifyUnauthorized() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('admin:unauthorized'))
  }
}

async function request(path, options = {}) {
  const { skipUnauthorizedEvent = false, _csrfRetry = false, ...fetchOptions } = options
  const method = String(fetchOptions.method || 'GET').toUpperCase()
  const headers = new Headers(fetchOptions.headers || {})
  const body = fetchOptions.body
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData

  if (body !== undefined && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (adminCsrfToken && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    headers.set('X-CSRF-Token', adminCsrfToken)
  }

  const res = await fetch(apiUrl(path), {
    ...fetchOptions,
    credentials: 'include',
    headers,
  })
  const data = await res.json().catch(() => null)

  if (!res.ok) {
    if (res.status === 401 && !skipUnauthorizedEvent) notifyUnauthorized()
    const csrfMismatch =
      res.status === 403 &&
      !_csrfRetry &&
      !['GET', 'HEAD', 'OPTIONS'].includes(method) &&
      String(data?.error || '').toLowerCase().includes('security token')
    if (csrfMismatch) {
      const session = await getAdminSession().catch(() => null)
      if (session?.csrfToken) {
        return request(path, { ...options, _csrfRetry: true })
      }
    }
    const error = new Error(data?.error || 'Request failed')
    error.status = res.status
    throw error
  }

  return data
}

export async function loginAdmin(credentials) {
  const data = await request('/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
    skipUnauthorizedEvent: true,
  })
  setAdminCsrfToken(data?.csrfToken)
  return data
}

export async function getAdminSession() {
  const res = await fetch(apiUrl('/admin/auth/session'), { credentials: 'include' })
  const data = await res.json().catch(() => null)

  if (res.status === 401) return null
  if (!res.ok) {
    const error = new Error(data?.error || 'Could not verify the admin session')
    error.status = res.status
    throw error
  }

  setAdminCsrfToken(data?.csrfToken)
  return data
}

export async function logoutAdmin() {
  try {
    return await request('/admin/auth/logout', {
      method: 'POST',
      skipUnauthorizedEvent: true,
    })
  } finally {
    setAdminCsrfToken('')
  }
}

export function changeAdminPassword(passwords) {
  return request('/admin/auth/change-password', {
    method: 'POST',
    body: JSON.stringify(passwords),
  })
}

export function getStaffAccounts() {
  return request('/admin/staff')
}

export function createStaffAccount(staff) {
  return request('/admin/staff', {
    method: 'POST',
    body: JSON.stringify(staff),
  })
}

export function updateStaffAccount(id, changes) {
  return request(`/admin/staff/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  })
}

export function resetStaffPassword(id, password) {
  return request(`/admin/staff/${encodeURIComponent(id)}/reset-password`, {
    method: 'POST',
    body: JSON.stringify({ password }),
  })
}

export function deleteStaffAccount(id) {
  return request(`/admin/staff/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

let adminProductsRequest = null
let adminBranchesRequest = null
let adminBrandsRequest = null

export function getAdminHomeFeatured() {
  return request('/admin/home-featured')
}

export function updateAdminHomeFeatured(productIds) {
  return request('/admin/home-featured', {
    method: 'PUT',
    body: JSON.stringify({ productIds }),
  })
}

export function getAdminProducts() {
  if (!adminProductsRequest) {
    adminProductsRequest = request('/admin/products').finally(() => {
      adminProductsRequest = null
    })
  }
  return adminProductsRequest
}

export function getAdminBranches() {
  if (!adminBranchesRequest) {
    adminBranchesRequest = request('/admin/branches').finally(() => {
      adminBranchesRequest = null
    })
  }
  return adminBranchesRequest
}

export function getAdminBrands() {
  if (!adminBrandsRequest) {
    adminBrandsRequest = request('/admin/brands').finally(() => {
      adminBrandsRequest = null
    })
  }
  return adminBrandsRequest
}

export function createAdminBranch(branch) {
  return request('/admin/branches', {
    method: 'POST',
    body: JSON.stringify(branch),
  })
}

export function updateAdminBranch(id, branch) {
  return request(`/admin/branches/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(branch),
  })
}

export function deleteAdminBranch(id) {
  return request(`/admin/branches/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export function createAdminBrand(brand) {
  return request('/admin/brands', {
    method: 'POST',
    body: JSON.stringify(brand),
  })
}

export function updateAdminBrand(id, brand) {
  return request(`/admin/brands/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(brand),
  })
}

export function deleteAdminBrand(id) {
  return request(`/admin/brands/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export function createInventoryItem(productId, inventoryItem) {
  return request(`/admin/products/${encodeURIComponent(productId)}/inventory`, {
    method: 'POST',
    body: JSON.stringify(inventoryItem),
  })
}

export function updateInventoryItem(id, inventoryItem) {
  return request(`/admin/inventory/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(inventoryItem),
  })
}

export function deleteInventoryItem(id) {
  return request(`/admin/inventory/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export function createUsedDevice(productId, usedDevice) {
  return request(`/admin/products/${encodeURIComponent(productId)}/used-devices`, {
    method: 'POST',
    body: JSON.stringify(usedDevice),
  })
}

export function updateUsedDevice(id, usedDevice) {
  return request(`/admin/used-devices/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(usedDevice),
  })
}

export function deleteUsedDevice(id) {
  return request(`/admin/used-devices/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export function createAdminProduct(product) {
  return request('/admin/products', {
    method: 'POST',
    body: JSON.stringify(product),
  })
}

export function updateAdminProduct(id, product, options = {}) {
  const query = options.skipLog ? '?skipLog=1' : ''
  return request(`/admin/products/${encodeURIComponent(id)}${query}`, {
    method: 'PUT',
    body: JSON.stringify(product),
  })
}

export function deleteAdminProduct(id) {
  return request(`/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export async function uploadImages(files) {
  const form = new FormData()
  for (const file of files) form.append('images', file)

  const data = await request('/admin/uploads', {
    method: 'POST',
    body: form,
  })

  return data?.images || []
}

export function deleteUploadedImage(publicId) {
  return request('/admin/uploads', {
    method: 'DELETE',
    body: JSON.stringify({ publicId }),
  })
}

export function deleteAdminProductImage(productId, image) {
  return request(`/admin/products/${encodeURIComponent(productId)}/images`, {
    method: 'DELETE',
    body: JSON.stringify({
      publicId: image?.publicId || '',
      url: image?.url || '',
    }),
  })
}
export function getAdminActivity(params = {}) {
  const query = new URLSearchParams()
  if (params.from) query.set('from', params.from)
  if (params.to) query.set('to', params.to)
  if (params.limit) query.set('limit', String(params.limit))
  const suffix = query.toString() ? `?${query.toString()}` : ''
  return request(`/admin/activity${suffix}`)
}

export function deleteAdminActivity(payload) {
  return request('/admin/activity', {
    method: 'DELETE',
    body: JSON.stringify(payload),
  })
}
