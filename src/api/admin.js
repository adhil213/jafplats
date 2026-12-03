import { apiUrl } from './catalogue'

async function request(path, options = {}) {
  const res = await fetch(apiUrl(path), {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await res.json().catch(() => null)

  if (!res.ok) {
    throw new Error(data?.error || 'Request failed')
  }

  return data
}

let adminProductsRequest = null
let adminBranchesRequest = null
let adminBrandsRequest = null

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

export function updateAdminProduct(id, product) {
  return request(`/admin/products/${encodeURIComponent(id)}`, {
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

  const res = await fetch(apiUrl('/admin/uploads'), {
    method: 'POST',
    body: form,
  })
  const data = await res.json().catch(() => null)

  if (!res.ok) {
    throw new Error(data?.error || 'Image upload failed')
  }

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
