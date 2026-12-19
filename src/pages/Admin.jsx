import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  History,
  KeyRound,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Smartphone,
  Star,
  Trash2,
  Users,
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
  updateAdminProduct,
  updateInventoryItem,
  updateUsedDevice,
  uploadImages,
} from '../api/admin'
import { formatPrice } from '../api/catalogue'
import { optimizedImage } from '../lib/images'
import AdminActivityLog from '../components/admin/AdminActivityLog'
import AdminChangePassword from '../components/admin/AdminChangePassword'
import AdminHomeFeatured from '../components/admin/AdminHomeFeatured'
import AdminSettings from '../components/admin/AdminSettings'
import AdminStaff from '../components/admin/AdminStaff'
import ProductImageManager from '../components/admin/ProductImageManager'

import { ADMIN_CACHE_KEY, clearAdminCache } from '../lib/adminCache'
import { useAdminAuth } from '../lib/adminAuthContext'
import { useSeo } from '../lib/useSeo'
const TYPE_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'Brand New' },
  { value: 'used', label: 'Pre Owned' },
]

const STATUS_OPTIONS = [
  { value: 'available', label: 'Available' },
  { value: 'booked', label: 'Booked' },
  { value: 'sold', label: 'Sold' },
  { value: 'not_available', label: 'Not available' },
]

const FORM_STATUS_TO_USED_STATUS = {
  available: 'available',
  booked: 'reserved',
  sold: 'sold',
  not_available: 'transferring',
}

const USED_STATUS_TO_FORM_STATUS = {
  available: 'available',
  reserved: 'booked',
  sold: 'sold',
  transferring: 'not_available',
}

const STORAGE_OPTIONS = ['16GB', '32GB', '64GB', '128GB', '256GB', '512GB', '1TB', '2TB']
const RAM_OPTIONS = ['4GB', '6GB', '8GB', '12GB', '16GB', '32GB']

const CONDITION_OPTIONS = ['New', 'Like new', 'Excellent', 'Good', 'Fair', 'Poor']

const IPHONE_MODELS = [
  'iPhone 18 Pro Max',
  'iPhone 18 Pro',
  'iPhone 18 Plus',
  'iPhone 18',
  'iPhone 18e',
  'iPhone 17 Pro Max',
  'iPhone 17 Pro',
  'iPhone 17 Plus',
  'iPhone 17',
  'iPhone 17e',
  'iPhone Air',
  'iPhone 16 Pro Max',
  'iPhone 16 Pro',
  'iPhone 16 Plus',
  'iPhone 16e',
  'iPhone 16',
  'iPhone 15 Pro Max',
  'iPhone 15 Pro',
  'iPhone 15 Plus',
  'iPhone 15',
  'iPhone 14 Pro Max',
  'iPhone 14 Pro',
  'iPhone 14 Plus',
  'iPhone 14',
  'iPhone SE (3rd generation)',
  'iPhone 13 Pro Max',
  'iPhone 13 Pro',
  'iPhone 13 mini',
  'iPhone 13',
  'iPhone SE (2nd generation)',
  'iPhone 12 Pro Max',
  'iPhone 12 Pro',
  'iPhone 12 mini',
  'iPhone 12',
  'iPhone 11 Pro Max',
  'iPhone 11 Pro',
  'iPhone 11',
  'iPhone XS Max',
  'iPhone XS',
  'iPhone XR',
  'iPhone X',
  'iPhone 8 Plus',
  'iPhone 8',
  'iPhone SE (1st generation)',
  'iPhone 7 Plus',
  'iPhone 7',
  'iPhone 6s Plus',
  'iPhone 6s',
  'iPhone 6 Plus',
  'iPhone 6',
  'iPhone 5s',
  'iPhone 5c',
  'iPhone 5',
]

const labelClass = 'text-xs font-semibold text-gray-600'
const controlClass =
  'mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100'
const sectionClass = 'rounded-2xl border border-gray-100 bg-white p-4 sm:p-5'
const sectionTitleClass = 'text-sm font-bold text-gray-900'
const actionClass =
  'inline-flex w-full min-w-0 items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-2.5 py-2 text-[11px] font-semibold leading-tight text-gray-700 transition hover:border-red-200 hover:text-red-700 sm:w-auto sm:px-5 sm:py-2.5 sm:text-sm'
const primaryActionClass =
  'inline-flex w-full min-w-0 items-center justify-center gap-2 rounded-full bg-red-600 px-2.5 py-2 text-[11px] font-semibold leading-tight text-white transition hover:bg-red-700 sm:w-auto sm:px-5 sm:py-2.5 sm:text-sm'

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
  productMode: 'new',
  productId: '',
  category: 'phone',
  brand: '',
  model: '',
  name: '',
  slug: '',
  basePrice: '',
  discount: '',
  description: '',
  display: '',
  displayType: '',
  camera: '',
  bajajFinanceAvailable: false,
  deliveryAvailable: false,
  productActive: true,
  images: [],
  pendingImages: [],
  branch: '',
  storage: '',
  ram: '',
  colour: '',
  quantity: '1',
  isActive: true,
  condition: 'New',
  batteryHealth: '100',
  cycleCount: '0',
  price: '',
  status: 'available',
}

function productFields(product) {
  return {
    category: product.category || 'phone',
    brand: product.brand,
    model: product.model,
    name: product.name,
    slug: product.slug,
    basePrice: String(product.basePricePaise / 100),
    discount: String((product.discount || 0) / 100),
    description: product.description || '',
    display: product.display || '',
    displayType: product.displayType || '',
    camera: product.camera || '',
    bajajFinanceAvailable: Boolean(product.bajajFinanceAvailable),
    deliveryAvailable: Boolean(product.deliveryAvailable),
    productActive: product.isActive,
  }
}

function listingToForm(listing) {
  const base = {
    type: listing.kind,
    productMode: 'existing',
    productId: listing.product.id,
    ...productFields(listing.product),
    images: listing.product.images || [],
    pendingImages: [],
    branch: listing.branch?.id || '',
    storage: listing.storage || '',
    ram: listing.ram || '',
    colour: listing.colour || '',
  }

  if (listing.kind === 'new') {
    const status =
      listing.status || (listing.isActive ? 'available' : 'not_available')

    return {
      ...base,
      quantity: String(listing.quantity),
      isActive: listing.isActive,
      condition: listing.condition || 'New',
      batteryHealth:
        listing.batteryHealth == null ? '100' : String(listing.batteryHealth),
      cycleCount: listing.cycleCount == null ? '0' : String(listing.cycleCount),
      price: '',
      status: USED_STATUS_TO_FORM_STATUS[status] || status,
    }
  }

  return {
    ...base,
    quantity: '1',
    isActive: true,
    condition: listing.condition || '',
    batteryHealth:
      listing.batteryHealth == null ? '' : String(listing.batteryHealth),
    cycleCount: listing.cycleCount == null ? '' : String(listing.cycleCount),
    price: String(listing.pricePaise / 100),
    status: USED_STATUS_TO_FORM_STATUS[listing.status] || 'available',
  }
}

function productDetailsPayload(form) {
  return {
    category: form.category || 'phone',
    brand: form.brand,
    model: form.model.trim(),
    name: form.name.trim(),
    slug: form.slug.trim(),
    basePricePaise: Math.round(Number(form.basePrice || 0) * 100),
    discount: Math.round(Number(form.discount || 0) * 100),
    description: form.description.trim(),
    display: form.display.trim(),
    displayType: form.displayType.trim(),
    camera: form.camera.trim(),
    bajajFinanceAvailable: Boolean(form.bajajFinanceAvailable),
    deliveryAvailable: Boolean(form.deliveryAvailable),
    isActive: form.productActive,
    images: form.images || [],
  }
}

function productToPayload(form) {
  const basePrice = form.type === 'used' ? form.price : form.basePrice

  return {
    ...productDetailsPayload(form),
    basePricePaise: Math.round(Number(basePrice || 0) * 100),
  }
}

function listingToPayload(form) {
  if (form.type === 'new') {
    return {
      branch: form.branch,
      storage: form.storage.trim(),
      ram: (form.ram || '').trim(),
      colour: form.colour.trim(),
      condition: (form.condition || 'New').trim(),
      batteryHealth: form.batteryHealth === '' ? 100 : Number(form.batteryHealth),
      cycleCount: form.cycleCount === '' ? 0 : Number(form.cycleCount),
      quantity: Number(form.quantity || 0),
      priceOverridePaise: null,
      isActive: form.status === 'available',
      status: FORM_STATUS_TO_USED_STATUS[form.status] || 'available',
    }
  }

  return {
    branch: form.branch,
    storage: form.storage.trim(),
    colour: form.colour.trim(),
    condition: form.condition.trim(),
    batteryHealth: form.batteryHealth === '' ? null : Number(form.batteryHealth),
    cycleCount: form.cycleCount === '' ? null : Number(form.cycleCount),
    pricePaise: Math.round(Number(form.price || 0) * 100),
    status: FORM_STATUS_TO_USED_STATUS[form.status] || 'available',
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
    listing.ram,
    listing.colour,
    listing.condition,
    listing.status,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

function listingStatusValue(listing) {
  return listing.kind === 'used'
    ? USED_STATUS_TO_FORM_STATUS[listing.status] || 'available'
    : USED_STATUS_TO_FORM_STATUS[listing.status] ||
        (listing.isActive ? 'available' : 'not_available')
}

function listingStatusLabel(listing) {
  const value = listingStatusValue(listing)
  return STATUS_OPTIONS.find((option) => option.value === value)?.label || value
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
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{label}</p>
      <p className="mt-0.5 break-words font-semibold text-gray-700">{value}</p>
    </div>
  )
}

function QuickStatusAction({ listing, busy, onChange }) {
  const [open, setOpen] = useState(false)
  const currentStatus = listingStatusValue(listing)

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={busy}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Change status for ${listing.product.model}`}
        className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-2.5 py-1.5 text-xs font-semibold text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
        {busy ? 'Saving' : 'Status'}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div
            role="menu"
            className="absolute left-0 z-20 mt-1 w-40 overflow-hidden rounded-xl border border-gray-200 bg-white p-1 shadow-lg sm:left-auto sm:right-0"
          >
            {STATUS_OPTIONS.map((option) => {
              const isActive = option.value === currentStatus
              return (
                <button
                  key={option.value}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false)
                    if (!isActive) onChange(option.value)
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition hover:bg-gray-50 ${
                    isActive ? 'text-red-700' : 'text-gray-700'
                  }`}
                >
                  {option.label}
                  {isActive && <Check className="h-3.5 w-3.5" />}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

export default function Admin() {
  const { user, isSuperAdmin, logout } = useAdminAuth()
  const [initialCache] = useState(readAdminCache)
  const [products, setProducts] = useState(() => initialCache?.products || [])
  const [branches, setBranches] = useState(() => initialCache?.branches || [])
  const [brands, setBrands] = useState(() => initialCache?.brands || [])
  const [loading, setLoading] = useState(() => !initialCache)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [statusSavingId, setStatusSavingId] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [showHomeFeatured, setShowHomeFeatured] = useState(false)
  const [showStaff, setShowStaff] = useState(false)
  const [showActivity, setShowActivity] = useState(false)
  const [showPassword, setShowPassword] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('change-password') === '1'
  })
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
    noindex: true,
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

  function handleLogout() {
    clearAdminCache()
    logout().catch(() => {})
  }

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

    if (brands.length === 0) {
      setError('No brands found. Add a brand before creating a new product.')
      return
    }

    setError('')
    setEditing(null)
    setForm({
      ...emptyForm,
      type,
      productMode: 'new',
      productId: '',
      brand: brands[0]?.name || '',
      branch: branches[0].id,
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
    const nextValue = type === 'checkbox' ? checked : value

    setForm((current) => {
      if (name === 'category') {
        const category = typeof nextValue === 'string' ? nextValue : 'phone'
        return {
          ...current,
          category,
          storage: category === 'accessories' ? '' : current.storage,
          ram: category === 'accessories' ? '' : current.ram || '',
          condition:
            category === 'phone'
              ? current.condition || (current.type === 'new' ? 'New' : '')
              : category === 'laptop'
                ? current.condition || ''
                : '',
          batteryHealth: category === 'phone' ? (current.batteryHealth === '' ? (current.type === 'new' ? '100' : '') : current.batteryHealth) : '',
          cycleCount: category === 'phone' ? (current.cycleCount === '' ? (current.type === 'new' ? '0' : '') : current.cycleCount) : '',
        }
      }

      if (name === 'brand') {
        return { ...current, brand: nextValue, model: '' }
      }

      return { ...current, [name]: nextValue }
    })
  }

  function switchPhoneType(type) {
    if (editing && editing.kind !== type) {
      const target = type === 'new' ? 'new' : 'used'
      const confirmed = window.confirm(
        `Change this listing from ${editing.kind} phone to ${target} phone?`
      )
      if (!confirmed) return
    }

    setForm((current) => ({
      ...current,
      type,
      condition: type === 'new' ? 'New' : '',
      batteryHealth: type === 'new' ? '100' : '',
      cycleCount: type === 'new' ? '0' : '',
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

      if (editing || (form.productMode === 'existing' && !createdProductId)) {
        await updateAdminProduct(productId, productDetailsPayload(form), { skipLog: true })
      }

      const payload = listingToPayload(form)

      if (editing) {
        if (editing.kind === form.type) {
          if (editing.kind === 'new') {
            await updateInventoryItem(editing.id, payload)
          } else {
            await updateUsedDevice(editing.id, payload)
          }
        } else if (form.type === 'new') {
          const { inventoryItem } = await createInventoryItem(productId, payload)
          try {
            await deleteUsedDevice(editing.id)
          } catch (err) {
            await deleteInventoryItem(inventoryItem.id).catch(() => {})
            throw err
          }
        } else {
          const { usedDevice } = await createUsedDevice(productId, payload)
          try {
            await deleteInventoryItem(editing.id)
          } catch (err) {
            await deleteUsedDevice(usedDevice.id).catch(() => {})
            throw err
          }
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
    const label = [listing.product.brand, listing.product.model, listing.storage, listing.ram]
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

  async function handleQuickStatus(listing, nextStatus) {
    setError('')
    setStatusSavingId(listing.id)

    try {
      const status = FORM_STATUS_TO_USED_STATUS[nextStatus] || 'available'
      if (listing.kind === 'new') {
        await updateInventoryItem(listing.id, {
          status,
          isActive: nextStatus === 'available',
        })
      } else {
        await updateUsedDevice(listing.id, { status })
      }
      await loadData({ silent: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setStatusSavingId('')
    }
  }

  const editingProduct = products.find((product) => product.id === form.productId)
  const brandOptions = [...new Set(brands.map((brand) => brand.name).filter(Boolean))]
  if (form.brand && !brandOptions.includes(form.brand)) brandOptions.unshift(form.brand)

  const isAppleBrand = form.brand.trim().toLowerCase() === 'apple'
  const modelOptions = isAppleBrand ? [...IPHONE_MODELS] : []
  if (form.model && !modelOptions.includes(form.model)) modelOptions.unshift(form.model)

  const storageOptions = [...STORAGE_OPTIONS]
  if (form.storage && !storageOptions.includes(form.storage)) {
    storageOptions.unshift(form.storage)
  }

  const ramOptions = [...RAM_OPTIONS]
  if (form.ram && !ramOptions.includes(form.ram)) {
    ramOptions.unshift(form.ram)
  }

  const conditionOptions = [...CONDITION_OPTIONS]
  if (form.condition && !conditionOptions.includes(form.condition)) {
    conditionOptions.unshift(form.condition)
  }

  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-10">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to home
      </Link>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-red-600">Admin</p>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">Phone inventory</h1>
          <p className="mt-1 text-sm text-gray-600">
            Signed in as <strong className="text-gray-800">{user?.username}</strong> (
            {isSuperAdmin ? 'Super Admin' : 'Staff'}). Manage listings and product photos in one
            place.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setShowSettings((current) => !current)}
              className={actionClass}
            >
              <Settings className="h-4 w-4 shrink-0" />
              Branches &amp; brands
            </button>
          )}
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setShowStaff((current) => !current)}
              className={actionClass}
            >
              <Users className="h-4 w-4 shrink-0" />
              Staff accounts
            </button>
          )}
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setShowActivity((current) => !current)}
              className={actionClass}
            >
              <History className="h-4 w-4 shrink-0" />
              Activity logs
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowHomeFeatured((current) => !current)}
            className={actionClass}
          >
            <Star className="h-4 w-4 shrink-0" />
            Home picks
          </button>
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className={actionClass}
            >
              <KeyRound className="h-4 w-4 shrink-0" />
              Change password
            </button>
          )}
          <button
            type="button"
            onClick={() => openCreate('new')}
            className={primaryActionClass}
          >
            <Plus className="h-4 w-4 shrink-0" />
            Add product
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className={actionClass}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Sign out
          </button>
        </div>
      </div>

      {showSettings && isSuperAdmin && (
        <AdminSettings
          branches={branches}
          brands={brands}
          onChanged={() => loadData({ silent: true })}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showStaff && isSuperAdmin && <AdminStaff onClose={() => setShowStaff(false)} />}

      {showActivity && isSuperAdmin && <AdminActivityLog onClose={() => setShowActivity(false)} />}

      {showHomeFeatured && <AdminHomeFeatured products={products} />}

      {showPassword && isSuperAdmin && (
        <AdminChangePassword
          username={user?.username}
          onClose={() => setShowPassword(false)}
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
          className="mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
        >
          <div className="border-b border-gray-100 bg-gray-50/80 p-4 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editing ? `Edit ${editing.kind} phone` : 'Add product'}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {editing
                    ? 'Update listing details, price, status, and photos.'
                    : 'Choose the type, fill in the details, and add photos.'}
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

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className={labelClass}>
                Listing type
                <select
                  name="type"
                  value={form.type}
                  onChange={(event) => switchPhoneType(event.target.value)}
                  className={controlClass}
                >
                  <option value="new">Brand New</option>
                  <option value="used">Pre Owned</option>
                </select>
              </label>

              <label className={labelClass}>
                Status
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className={controlClass}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="space-y-4 p-4 sm:p-6">
            <section className={sectionClass}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className={sectionTitleClass}>Product details</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {editing
                      ? 'Changes update this shared product and all its listings.'
                      : form.brand.trim().toLowerCase() === 'apple'
                        ? 'Apple models use the iPhone model list below.'
                        : 'Enter the model name for this brand.'}
                  </p>
                </div>
                <label className="flex shrink-0 items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">
                  <input
                    name="productActive"
                    type="checkbox"
                    checked={form.productActive}
                    onChange={handleChange}
                    className="h-4 w-4 accent-red-600"
                  />
                  Active
                </label>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className={labelClass}>
                    Category
                    <select
                      name="category"
                      value={form.category || 'phone'}
                      onChange={handleChange}
                      className={controlClass}
                    >
                      <option value="phone">Phone</option>
                      <option value="laptop">Laptop</option>
                      <option value="accessories">Accessories</option>
                    </select>
                  </label>

                  <label className={labelClass}>
                    Brand
                    <input
                      name="brand"
                      list="brand-options"
                      value={form.brand}
                      onChange={handleChange}
                      placeholder={form.category === 'accessories' ? 'e.g. Apple, Samsung, Boat' : 'Select or type brand'}
                      required
                      className={controlClass}
                    />
                    <datalist id="brand-options">
                      {brandOptions.map((brand) => (
                        <option key={brand} value={brand} />
                      ))}
                    </datalist>
                    {brandOptions.length === 0 && form.category === 'phone' && (
                      <p className="mt-1 text-[11px] font-normal text-gray-500">
                        You can type a custom brand.
                      </p>
                    )}
                  </label>

                  {isAppleBrand && (form.category || 'phone') === 'phone' ? (
                    <label className={labelClass}>
                      Model
                      <select
                        name="model"
                        value={form.model}
                        onChange={handleChange}
                        required
                        className={controlClass}
                      >
                        <option value="">Select iPhone model</option>
                        {modelOptions.map((model) => (
                          <option key={model} value={model}>
                            {model}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <label className={labelClass}>
                      Model
                      <input
                        name="model"
                        value={form.model}
                        onChange={handleChange}
                        placeholder={form.category === 'laptop' ? 'MacBook Air M2' : form.category === 'accessories' ? 'Charger / Case / Earbuds' : 'Galaxy S24'}
                        required
                        className={controlClass}
                      />
                    </label>
                  )}

                  <label className={`${labelClass} sm:col-span-2`}>
                    Display name
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="iPhone 15 128 GB"
                      required
                      className={controlClass}
                    />
                  </label>

                  <label className={labelClass}>
                    Discount (INR)
                    <input
                      name="discount"
                      type="number"
                      min="0"
                      step="1"
                      value={form.discount}
                      onChange={handleChange}
                      placeholder="2000"
                      className={controlClass}
                    />
                    <span className="mt-1 text-[11px] font-normal text-gray-500">
                      Optional. Enter amount off; shows the real price crossed out.
                    </span>
                  </label>

                  <label className={`${labelClass} sm:col-span-2`}>
                    Description
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Short product description"
                      className={controlClass}
                    />
                  </label>

                  {(form.category || 'phone') === 'phone' && (
                    <>
                      <label className={labelClass}>
                        Display
                        <input
                          name="display"
                          value={form.display}
                          onChange={handleChange}
                          placeholder='6.1"'
                          className={controlClass}
                        />
                      </label>

                      <label className={labelClass}>
                        Display type
                        <input
                          name="displayType"
                          value={form.displayType}
                          onChange={handleChange}
                          placeholder="Super Retina XDR OLED"
                          className={controlClass}
                        />
                      </label>

                      <label className={`${labelClass} sm:col-span-2`}>
                        Camera
                        <input
                          name="camera"
                          value={form.camera}
                          onChange={handleChange}
                          placeholder="48MP + 12MP"
                          className={controlClass}
                        />
                      </label>
                    </>
                  )}

                  <div className="sm:col-span-2 grid gap-3 sm:grid-cols-2">
                    <label className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700">
                      <input
                        type="checkbox"
                        name="bajajFinanceAvailable"
                        checked={form.bajajFinanceAvailable}
                        onChange={handleChange}
                        className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
                      />
                      Bajaj Finance available
                    </label>
                    <label className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700">
                      <input
                        type="checkbox"
                        name="deliveryAvailable"
                        checked={form.deliveryAvailable}
                        onChange={handleChange}
                        className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
                      />
                      Delivery available
                    </label>
                  </div>
              </div>

              <div className="mt-5 border-t border-gray-100 pt-4">
                <h4 className={sectionTitleClass}>Photos</h4>
                <p className="mt-1 text-xs text-gray-500">
                  Add clear photos. The first image is used on cards.
                </p>
                <div className="mt-3">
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
                      images={form.images}
                      onImagesChange={(images) => {
                        updateProductImages(editingProduct.id, images)
                        setForm((current) => ({ ...current, images }))
                      }}
                      disabled={saving}
                    />
                  ) : null}
                </div>
              </div>
            </section>

            <section className={sectionClass}>
              <div>
                <h3 className={sectionTitleClass}>Listing details</h3>
                <p className="mt-1 text-xs text-gray-500">
                  Stock and condition fields depend on the selected listing type.
                </p>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Branch
                  <select
                    name="branch"
                    value={form.branch}
                    onChange={handleChange}
                    required
                    className={controlClass}
                  >
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </label>

                {form.category !== 'accessories' && (
                  <>
                    <label className={labelClass}>
                      Storage
                      <select
                        name="storage"
                        value={form.storage}
                        onChange={handleChange}
                        required={(form.category || 'phone') !== 'accessories'}
                        className={controlClass}
                      >
                        <option value="">Select storage</option>
                        {storageOptions.map((storage) => (
                          <option key={storage} value={storage}>
                            {storage}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className={labelClass}>
                      RAM
                      <select
                        name="ram"
                        value={form.ram}
                        onChange={handleChange}
                        className={controlClass}
                      >
                        <option value="">Select RAM</option>
                        {ramOptions.map((ram) => (
                          <option key={ram} value={ram}>
                            {ram}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                )}

                <label className={labelClass}>
                  Colour
                  <input
                    name="colour"
                    value={form.colour}
                    onChange={handleChange}
                    placeholder="Blue"
                    className={controlClass}
                  />
                </label>

                <label className={labelClass}>
                  Condition
                  <select
                    name="condition"
                    value={form.condition}
                    onChange={handleChange}
                    required
                    className={controlClass}
                  >
                    <option value="">Select condition</option>
                    {conditionOptions.map((condition) => (
                      <option key={condition} value={condition}>
                        {condition}
                      </option>
                    ))}
                  </select>
                </label>

                {(form.category || 'phone') === 'phone' && (
                  <>
                    <label className={labelClass}>
                      Battery health (%)
                      <input
                        name="batteryHealth"
                        type="number"
                        min="0"
                        max="100"
                        value={form.batteryHealth}
                        onChange={handleChange}
                        placeholder="100"
                        className={controlClass}
                      />
                    </label>

                    <label className={labelClass}>
                      Cycle count
                      <input
                        name="cycleCount"
                        type="number"
                        min="0"
                        step="1"
                        value={form.cycleCount}
                        onChange={handleChange}
                        placeholder="0"
                        className={controlClass}
                      />
                    </label>
                  </>
                )}

                {form.type === 'new' ? (
                  <>
                    <label className={labelClass}>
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
                        className={controlClass}
                      />
                    </label>

                    <label className={labelClass}>
                      Stock quantity
                      <input
                        name="quantity"
                        type="number"
                        min="0"
                        step="1"
                        value={form.quantity}
                        onChange={handleChange}
                        required
                        className={controlClass}
                      />
                    </label>
                  </>
                ) : (
                  <label className={labelClass}>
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
                      className={controlClass}
                    />
                  </label>
                )}
              </div>
            </section>
          </div>

          <div className="flex flex-col gap-2 border-t border-gray-100 bg-gray-50/60 px-4 py-4 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-full border border-gray-200 bg-white px-5 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Check className="h-4 w-4" />
              {saving ? 'Saving...' : editing ? 'Save changes' : 'Add product'}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full justify-center rounded-full bg-gray-100 p-1 sm:inline-flex sm:w-fit">
          {TYPE_FILTERS.map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => setTypeFilter(type.value)}
              className={`flex-1 rounded-full px-4 py-1.5 text-xs font-semibold transition sm:flex-none ${
                typeFilter === type.value
                  ? 'bg-white text-red-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {type.label}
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
              className="w-full rounded-full border border-gray-200 py-2 pl-9 pr-4 text-sm text-gray-900 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 sm:w-64"
            />
          </label>

          <select
            value={branchFilter}
            onChange={(event) => setBranchFilter(event.target.value)}
            className="w-full rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 sm:w-auto"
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
            Loading product listings...
          </p>
        ) : filteredListings.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-semibold text-gray-900">No product listings found</p>
            <p className="mt-1 text-sm text-gray-600">
              Add a product or change the filters above.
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
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full ${
                        listing.kind === 'new'
                          ? 'bg-red-50 text-red-700'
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
                              ? 'bg-red-100 text-red-700'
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
                  </div>

                  <div className="flex flex-wrap items-center gap-1 sm:shrink-0 sm:justify-end">
                    <button
                      type="button"
                      onClick={() => openEdit(listing)}
                      className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-2.5 py-1.5 text-xs font-semibold text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <QuickStatusAction
                      listing={listing}
                      busy={statusSavingId === listing.id}
                      onChange={(nextStatus) => handleQuickStatus(listing, nextStatus)}
                    />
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
                  <Detail label="RAM" value={listing.ram} />
                  <Detail label="Colour" value={listing.colour} />
                  <Detail label="Condition" value={listing.condition} />
                  <Detail
                    label="Battery"
                    value={
                      listing.batteryHealth == null
                        ? ''
                        : `${listing.batteryHealth}%`
                    }
                  />
                  <Detail label="Cycles" value={listing.cycleCount} />
                  <Detail label="Status" value={listingStatusLabel(listing)} />
                  {listing.kind === 'new' && (
                    <Detail label="Quantity" value={listing.quantity} />
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                  <p className="text-sm font-bold text-gray-900">
                    {formatPrice(listingPrice(listing))}
                  </p>
                  <p className="text-xs text-gray-500">
                    {listing.kind === 'new' ? 'Brand New stock' : 'Pre Owned device'}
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





