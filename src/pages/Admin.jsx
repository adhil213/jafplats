import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  Pencil,
  Plus,
  Search,
  Settings,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react'
import {
  createAdminProduct,
  createInventoryItem,
  createUsedDevice,
  deleteAdminProduct,
  deleteInventoryItem,
  deleteUploadedImage,
  deleteUsedDevice,
  getAdminBranches,
  getAdminBrands,
  getAdminProducts,
  updateInventoryItem,
  updateUsedDevice,
  uploadImages,
} from '../api/admin'
import { formatPrice } from '../api/catalogue'
import { optimizedImage } from '../lib/images'
import AdminSettings from '../components/admin/AdminSettings'
import ProductImageManager from '../components/admin/ProductImageManager'
import { useSeo } from '../lib/useSeo'
const USED_STATUSES = ['available', 'reserved', 'sold', 'transferring']
const TYPE_FILTERS = ['all', 'new', 'used']
const ADMIN_CACHE_KEY = 'jaf-admin-cache-v2'

function readAdminCache() {
  try {
    const raw = localStorage.getItem(ADMIN_CACHE_KEY)
    if (!raw) return null

    const cached = JSON.parse(raw)
    if (!Array.isArray(cached?.products) || !Array.isArray(cached?.branches)) {
      return null
    }

    return {
      products: cached.products,
      branches: cached.branches,
      brands: Array.isArray(cached.brands) ? cached.brands : [],
    }
  } catch {
    return null
  }
}

function writeAdminCache(products, branches, brands) {
  try {
    localStorage.setItem(
      ADMIN_CACHE_KEY,
      JSON.stringify({ products, branches, brands, savedAt: Date.now() })
    )
  } catch {
    return
  }
}

const emptyForm = {
  type: 'new',
  productMode: 'existing',
  productId: '',
  brand: '',
  model: '',
  name: '',
  slug: '',
  basePrice: '',
  description: '',
  productActive: true,
  images: [],
  pendingImages: [],
  branch: '',
  storage: '',
  colour: '',
  quantity: '1',
  priceOverride: '',
  isActive: true,
  condition: '',
  batteryHealth: '',
  price: '',
  status: 'available',
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function productFields(product) {
  return {
    brand: product.brand,
    model: product.model,
    name: product.name,
    slug: product.slug,
    basePrice: String(product.basePricePaise / 100),
    description: product.description || '',
    productActive: product.isActive,
  }
}

function listingToForm(listing) {
  const base = {
    type: listing.kind,
    productMode: 'existing',
    productId: listing.product.id,
    ...productFields(listing.product),
    branch: listing.branch?.id || '',
    storage: listing.storage || '',
    colour: listing.colour || '',
  }

  if (listing.kind === 'new') {
    return {
      ...base,
      quantity: String(listing.quantity),
      priceOverride:
        listing.priceOverridePaise == null ? '' : String(listing.priceOverridePaise / 100),
      isActive: listing.isActive,
      condition: '',
      batteryHealth: '',
      price: '',
      status: 'available',
    }
  }

  return {
    ...base,
    quantity: '1',
    priceOverride: '',
    isActive: true,
    condition: listing.condition || '',
    batteryHealth:
      listing.batteryHealth == null ? '' : String(listing.batteryHealth),
    price: String(listing.pricePaise / 100),
    status: listing.status,
  }
}

function productToPayload(form) {
  const basePrice = form.type === 'used' ? form.price : form.basePrice

  return {
    brand: form.brand,
    model: form.model.trim(),
    name: form.name.trim(),
    slug: form.slug.trim(),
    basePricePaise: Math.round(Number(basePrice || 0) * 100),
    description: form.description.trim(),
    isActive: form.productActive,
    images: form.images || [],
  }
}

function listingToPayload(form) {
  if (form.type === 'new') {
    return {
      branch: form.branch,
      storage: form.storage.trim(),
      colour: form.colour.trim(),
      quantity: Number(form.quantity || 0),
      priceOverridePaise:
        form.priceOverride === '' ? null : Math.round(Number(form.priceOverride) * 100),
      isActive: form.isActive,
    }
  }

  return {
    branch: form.branch,
    storage: form.storage.trim(),
    colour: form.colour.trim(),
    condition: form.condition.trim(),
    batteryHealth: form.batteryHealth === '' ? null : Number(form.batteryHealth),
    pricePaise: Math.round(Number(form.price || 0) * 100),
    status: form.status,
  }
}

function flattenProducts(products) {
  return products.flatMap((product) => [
    ...product.inventory.map((item) => ({ ...item, kind: 'new', product })),
    ...product.usedDevices.map((item) => ({ ...item, kind: 'used', product })),
  ])
}

function listingSearchText(listing) {
  return [
    listing.product.brand,
    listing.product.model,
    listing.product.name,
    listing.branch?.name,
    listing.storage,
    listing.colour,
    listing.condition,
    listing.status,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

function listingPrice(listing) {
  return listing.kind === 'new'
    ? (listing.priceOverridePaise ?? listing.product.basePricePaise)
    : listing.pricePaise
}

function imageUrl(image) {
  if (!image) return ''
  return typeof image === 'string' ? image : image.url || ''
}

function listingImage(listing) {
  const usedImage = (listing.images || []).map(imageUrl).find(Boolean)
  const productImage = (listing.product.images || []).map(imageUrl).find(Boolean)
  return usedImage || productImage || ''
}

function Detail({ label, value }) {
  if (value === undefined || value === null || value === '') return null

  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{label}</p>
      <p className="mt-0.5 font-semibold text-gray-700">{value}</p>
    </div>
  )
}

export default function Admin() {
  const [initialCache] = useState(readAdminCache)
  const [products, setProducts] = useState(() => initialCache?.products || [])
  const [branches, setBranches] = useState(() => initialCache?.branches || [])
  const [brands, setBrands] = useState(() => initialCache?.brands || [])
  const [loading, setLoading] = useState(() => !initialCache)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [typeFilter, setTypeFilter] = useState('all')
  const [branchFilter, setBranchFilter] = useState('all')
  const [search, setSearch] = useState('')

  useSeo({
    title: 'Admin Inventory | JAF Planet',
    description: 'Manage JAF Planet new and used phone listings.',
    canonicalPath: window.location.pathname,
  })

  async function loadData({ silent = false } = {}) {
    if (!silent) setLoading(true)
    setError('')

    try {
      const [productData, branchData, brandData] = await Promise.all([
        getAdminProducts(),
        getAdminBranches(),
        getAdminBrands(),
      ])
      const nextProducts = productData.items || []
      const nextBranches = branchData.items || []
      const nextBrands = brandData.items || []
      setProducts(nextProducts)
      setBranches(nextBranches)
      setBrands(nextBrands)
      writeAdminCache(nextProducts, nextBranches, nextBrands)
    } catch (err) {
      setError(err.message)
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    Promise.all([getAdminProducts(), getAdminBranches(), getAdminBrands()])
      .then(([productData, branchData, brandData]) => {
        if (!active) return
        const nextProducts = productData.items || []
        const nextBranches = branchData.items || []
        const nextBrands = brandData.items || []
        setProducts(nextProducts)
        setBranches(nextBranches)
        setBrands(nextBrands)
        writeAdminCache(nextProducts, nextBranches, nextBrands)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const deferredSearch = useDeferredValue(search)
  const listings = useMemo(() => flattenProducts(products), [products])
  const searchTerm = deferredSearch.trim().toLowerCase()
  const filteredListings = useMemo(
    () =>
      listings.filter((listing) => {
        if (typeFilter !== 'all' && listing.kind !== typeFilter) return false
        if (branchFilter !== 'all' && listing.branch?.id !== branchFilter) return false
        if (searchTerm && !listingSearchText(listing).includes(searchTerm)) return false
        return true
      }),
    [listings, typeFilter, branchFilter, searchTerm]
  )

  function updateProductImages(productId, images) {
    setProducts((current) => {
      const next = current.map((product) =>
        product.id === productId ? { ...product, images } : product
      )
      writeAdminCache(next, branches, brands)
      return next
    })
  }

  function openCreate(type) {
    if (branches.length === 0) {
      setError('No branches found. Add a branch before creating a phone listing.')
      return
    }

    if (products.length === 0 && brands.length === 0) {
      setError('No brands found. Add a brand before creating a new product.')
      return
    }

    const firstProduct = products[0]

    setError('')
    setEditing(null)
    setForm({
      ...emptyForm,
      type,
      productMode: firstProduct ? 'existing' : 'new',
      productId: firstProduct?.id || '',
      brand: brands[0]?.name || '',
      branch: branches[0].id,
      ...(firstProduct ? productFields(firstProduct) : {}),
    })
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openEdit(listing) {
    setError('')
    setEditing({ kind: listing.kind, id: listing.id, productId: listing.product.id })
    setForm(listingToForm(listing))
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function closeForm() {
    setShowForm(false)
    setEditing(null)
    setForm(emptyForm)
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  function switchProductMode(mode) {
    setForm((current) => {
      if (mode === 'new') {
        return {
          ...current,
          productMode: 'new',
          productId: '',
          brand: brands[0]?.name || '',
          model: '',
          name: '',
          slug: '',
          basePrice: '',
          description: '',
          productActive: true,
          images: [],
          pendingImages: [],
        }
      }

      return {
        ...current,
        productMode: 'existing',
        productId: current.productId || products[0]?.id || '',
        images: [],
        pendingImages: [],
      }
    })
  }

  function generateSlug() {
    setForm((current) => ({
      ...current,
      slug: slugify(current.name || current.model),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    let createdProductId = null
    let uploadedImages = []

    try {
      let productId = editing?.productId || form.productId

      if (!editing && form.productMode === 'new') {
        if (form.pendingImages.length > 0) {
          uploadedImages = await uploadImages(form.pendingImages)
        }

        const created = await createAdminProduct({
          ...productToPayload(form),
          images: [...(form.images || []), ...uploadedImages],
        })
        productId = created.product.id
        createdProductId = productId
      }

      if (!productId) throw new Error('Select a product or create a new one.')

      const payload = listingToPayload(form)

      if (editing) {
        if (editing.kind === 'new') {
          await updateInventoryItem(editing.id, payload)
        } else {
          await updateUsedDevice(editing.id, payload)
        }
      } else if (form.type === 'new') {
        await createInventoryItem(productId, payload)
      } else {
        await createUsedDevice(productId, payload)
      }

      closeForm()
      await loadData({ silent: true })
    } catch (err) {
      if (createdProductId) {
        try {
          await deleteAdminProduct(createdProductId)
        } catch {
          setError(`${err.message}. The new product could not be cleaned up.`)
          return
        }
      } else if (uploadedImages.length > 0) {
        await Promise.allSettled(
          uploadedImages.map((image) => deleteUploadedImage(image.publicId))
        )
      }
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(listing) {
    const label = [listing.product.brand, listing.product.model, listing.storage]
      .filter(Boolean)
      .join(' ')
    const confirmed = window.confirm(`Delete this ${listing.kind} phone listing? ${label}`)
    if (!confirmed) return

    setError('')
    try {
      if (listing.kind === 'new') {
        await deleteInventoryItem(listing.id)
      } else {
        await deleteUsedDevice(listing.id)
      }
      if (editing?.id === listing.id) closeForm()
      await loadData({ silent: true })
    } catch (err) {
      setError(err.message)
    }
  }

  const editingProduct = products.find((product) => product.id === form.productId)
  const brandOptions = [...new Set(brands.map((brand) => brand.name).filter(Boolean))]
  if (form.brand && !brandOptions.includes(form.brand)) brandOptions.unshift(form.brand)

  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-10">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm font-semibold text-purple-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to home
      </Link>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-purple-600">Admin</p>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">Phone inventory</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage branches, brands, listings, and product photos in one place.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => setShowSettings((current) => !current)}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-purple-200 hover:text-purple-700"
          >
            <Settings className="h-4 w-4" />
            Branches & brands
          </button>
          <button
            type="button"
            onClick={() => openCreate('new')}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700"
          >
            <Plus className="h-4 w-4" />
            Add phone
          </button>
        </div>
      </div>

      {showSettings && (
        <AdminSettings
          branches={branches}
          brands={brands}
          onChanged={() => loadData({ silent: true })}
        />
      )}

      {error && (
        <div className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {editing ? `Edit ${editing.kind} phone` : 'Add phone'}
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                {form.type === 'new'
                  ? 'New phone uses stock fields.'
                  : 'Used phone also needs condition, battery, and status.'}
              </p>
            </div>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
              aria-label="Close form"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {!editing && (
            <div className="mt-4 inline-flex rounded-full bg-gray-100 p-1">
              {['new', 'used'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, type }))}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
                    form.type === type
                      ? 'bg-white text-purple-700 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {type} phone
                </button>
              ))}
            </div>
          )}

          <div className="mt-5 rounded-xl border border-gray-100 p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-gray-900">Product</h3>
              {!editing && (
                <div className="inline-flex rounded-full bg-gray-100 p-1">
                  <button
                    type="button"
                    onClick={() => switchProductMode('existing')}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      form.productMode === 'existing'
                        ? 'bg-white text-purple-700 shadow-sm'
                        : 'text-gray-600'
                    }`}
                  >
                    Existing
                  </button>
                  <button
                    type="button"
                    onClick={() => switchProductMode('new')}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      form.productMode === 'new'
                        ? 'bg-white text-purple-700 shadow-sm'
                        : 'text-gray-600'
                    }`}
                  >
                    New product
                  </button>
                </div>
              )}
            </div>

            {editing ? (
              <p className="mt-3 text-sm text-gray-700">
                {editingProduct
                  ? `${editingProduct.brand} ${editingProduct.model} - ${editingProduct.name}`
                  : 'Product'}
              </p>
            ) : form.productMode === 'existing' ? (
              <label className="mt-3 block text-xs font-semibold text-gray-600">
                Product
                <select
                  name="productId"
                  value={form.productId}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                >
                  <option value="">Select a product</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.brand} {product.model} - {product.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-semibold text-gray-600">
                  Brand
                  <select
                    name="brand"
                    value={form.brand}
                    onChange={handleChange}
                    required
                    className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                  >
                    <option value="">Select a brand</option>
                    {brandOptions.map((brand) => (
                      <option key={brand} value={brand}>
                        {brand}
                      </option>
                    ))}
                  </select>
                  {brandOptions.length === 0 && (
                    <p className="mt-1 text-[11px] font-normal text-gray-500">
                      Add a brand in Branches &amp; brands first.
                    </p>
                  )}
                </label>

                <label className="text-xs font-semibold text-gray-600">
                  Model
                  <input
                    name="model"
                    value={form.model}
                    onChange={handleChange}
                    placeholder="iPhone 15"
                    required
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                  />
                </label>

                <label className="text-xs font-semibold text-gray-600">
                  Display name
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="iPhone 15 128 GB"
                    required
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                  />
                </label>

                <div className="text-xs font-semibold text-gray-600 sm:col-span-2">
                  Slug
                  <div className="mt-1 flex gap-2">
                    <input
                      name="slug"
                      value={form.slug}
                      onChange={handleChange}
                      placeholder="iphone-15-128-jaf-1016"
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                    />
                    <button
                      type="button"
                      onClick={generateSlug}
                      className="shrink-0 rounded-xl border border-purple-200 px-3 py-2 text-xs font-semibold text-purple-700 transition hover:bg-purple-50"
                    >
                      Generate
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] font-normal text-gray-500">
                    Leave blank to generate automatically.
                  </p>
                </div>

                {form.type === 'new' && (
                  <label className="text-xs font-semibold text-gray-600">
                    Base price (INR)
                    <input
                      name="basePrice"
                      type="number"
                      min="0"
                      step="1"
                      value={form.basePrice}
                      onChange={handleChange}
                      placeholder="49900"
                      required
                      className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                    />
                  </label>
                )}

                <label className="flex items-center gap-2 self-end rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-700">
                  <input
                    name="productActive"
                    type="checkbox"
                    checked={form.productActive}
                    onChange={handleChange}
                    className="h-4 w-4 accent-purple-600"
                  />
                  Visible in catalogue
                </label>

                <label className="text-xs font-semibold text-gray-600 sm:col-span-2">
                  Description
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Short product description"
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                  />
                </label>
              </div>
            )}

            <div className="mt-4">
              {form.productMode === 'new' ? (
                <ProductImageManager
                  images={form.images}
                  pendingFiles={form.pendingImages}
                  onImagesChange={(images) =>
                    setForm((current) => ({ ...current, images }))
                  }
                  onPendingChange={(pendingImages) =>
                    setForm((current) => ({ ...current, pendingImages }))
                  }
                  disabled={saving}
                />
              ) : editingProduct ? (
                <ProductImageManager
                  key={editingProduct.id}
                  productId={editingProduct.id}
                  images={editingProduct.images || []}
                  onImagesChange={(images) => updateProductImages(editingProduct.id, images)}
                  disabled={saving}
                />
              ) : null}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-gray-100 bg-gray-50/60 p-3 sm:p-4">
            <h3 className="text-sm font-bold text-gray-900">
              {form.type === 'new' ? 'New phone details' : 'Used phone details'}
            </h3>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-gray-600">
                Branch
                <select
                  name="branch"
                  value={form.branch}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                >
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold text-gray-600">
                Storage
                <input
                  name="storage"
                  value={form.storage}
                  onChange={handleChange}
                  placeholder={form.type === 'new' ? '128GB' : '256GB'}
                  required
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                />
              </label>

              <label className="text-xs font-semibold text-gray-600">
                Colour
                <input
                  name="colour"
                  value={form.colour}
                  onChange={handleChange}
                  placeholder={form.type === 'new' ? 'Blue' : 'Silver'}
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                />
              </label>

              {form.type === 'new' ? (
                <>
                  <label className="text-xs font-semibold text-gray-600">
                    Quantity
                    <input
                      name="quantity"
                      type="number"
                      min="0"
                      step="1"
                      value={form.quantity}
                      onChange={handleChange}
                      required
                      className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                    />
                  </label>

                  <label className="text-xs font-semibold text-gray-600">
                    Price override (INR, optional)
                    <input
                      name="priceOverride"
                      type="number"
                      min="0"
                      step="1"
                      value={form.priceOverride}
                      onChange={handleChange}
                      placeholder="Use product base price"
                      className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                    />
                  </label>

                  <label className="flex items-center gap-2 self-end rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700">
                    <input
                      name="isActive"
                      type="checkbox"
                      checked={form.isActive}
                      onChange={handleChange}
                      className="h-4 w-4 accent-purple-600"
                    />
                    Visible in catalogue
                  </label>
                </>
              ) : (
                <>
                  <label className="text-xs font-semibold text-gray-600">
                    Condition
                    <input
                      name="condition"
                      value={form.condition}
                      onChange={handleChange}
                      placeholder="Good"
                      required
                      className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                    />
                  </label>

                  <label className="text-xs font-semibold text-gray-600">
                    Battery health (%)
                    <input
                      name="batteryHealth"
                      type="number"
                      min="0"
                      max="100"
                      value={form.batteryHealth}
                      onChange={handleChange}
                      placeholder="89"
                      className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                    />
                  </label>

                  <label className="text-xs font-semibold text-gray-600">
                    Price (INR)
                    <input
                      name="price"
                      type="number"
                      min="0"
                      step="1"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="149900"
                      required
                      className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                    />
                  </label>

                  <label className="text-xs font-semibold text-gray-600">
                    Status
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                    >
                      {USED_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-full border border-gray-200 px-5 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-purple-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Check className="h-4 w-4" />
              {saving ? 'Saving...' : editing ? 'Save changes' : 'Add phone'}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex w-fit rounded-full bg-gray-100 p-1">
          {TYPE_FILTERS.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
                typeFilter === type
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search model, storage, colour..."
              className="w-full rounded-full border border-gray-200 py-2 pl-9 pr-4 text-sm text-gray-900 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 sm:w-64"
            />
          </label>

          <select
            value={branchFilter}
            onChange={(event) => setBranchFilter(event.target.value)}
            className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
          >
            <option value="all">All branches</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-3 text-xs text-gray-500">
        Showing {filteredListings.length} of {listings.length} listings
      </p>

      <div className="mt-4">
        {loading ? (
          <p className="rounded-2xl border border-gray-100 bg-white p-6 text-sm text-gray-500 shadow-sm">
            Loading phone listings...
          </p>
        ) : filteredListings.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-semibold text-gray-900">No phone listings found</p>
            <p className="mt-1 text-sm text-gray-600">
              Add a phone or change the filters above.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {filteredListings.map((listing) => {
              const image = listingImage(listing)

              return (
              <article
                key={`${listing.kind}-${listing.id}`}
                className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full ${
                      listing.kind === 'new'
                        ? 'bg-purple-50 text-purple-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {image ? (
                      <img
                        src={optimizedImage(image, { width: 96 })}
                        alt={`${listing.product.brand} ${listing.product.model}`}
                        loading="lazy"
                        decoding="async"
                        width="96"
                        height="96"
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <Smartphone className="h-6 w-6" strokeWidth={1.5} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          listing.kind === 'new'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {listing.kind}
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                        {listing.product.brand}
                      </span>
                    </div>

                    <h2 className="mt-1 truncate text-sm font-bold text-gray-900">
                      {listing.product.model}
                    </h2>
                    <p className="truncate text-xs text-gray-500">{listing.product.name}</p>
                  </div>

                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(listing)}
                      className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-2.5 py-1.5 text-xs font-semibold text-gray-600 transition hover:border-purple-200 hover:bg-purple-50 hover:text-purple-700"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(listing)}
                      className="rounded-full p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete listing"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-gray-50 px-3 py-3 text-xs sm:grid-cols-3">
                  <Detail label="Branch" value={listing.branch?.name} />
                  <Detail label="Storage" value={listing.storage} />
                  <Detail label="Colour" value={listing.colour} />
                  {listing.kind === 'new' ? (
                    <>
                      <Detail label="Quantity" value={listing.quantity} />
                      <Detail
                        label="Visibility"
                        value={listing.isActive ? 'Active' : 'Hidden'}
                      />
                    </>
                  ) : (
                    <>
                      <Detail label="Condition" value={listing.condition} />
                      <Detail
                        label="Battery"
                        value={
                          listing.batteryHealth == null
                            ? ''
                            : `${listing.batteryHealth}%`
                        }
                      />
                      <Detail label="Status" value={listing.status} />
                    </>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                  <p className="text-sm font-bold text-gray-900">
                    {formatPrice(listingPrice(listing))}
                  </p>
                  <p className="text-xs text-gray-500">
                    {listing.kind === 'new' ? 'New stock' : 'Used device'}
                  </p>
                </div>
              </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
