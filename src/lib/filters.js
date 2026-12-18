export const BRAND_OPTIONS = [
  { slug: 'apple', name: 'Apple' },
  { slug: 'samsung', name: 'Samsung' },
  { slug: 'oneplus', name: 'OnePlus' },
]

export function brandSlug(name) {
  return String(name ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const CONDITION_OPTIONS = [
  { value: 'new', label: 'Brand New' },
  { value: 'used', label: 'Pre Owned' },
]

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name', label: 'Model name' },
]

const CONDITION_VALUES = CONDITION_OPTIONS.map((option) => option.value)
const SORT_VALUES = SORT_OPTIONS.map((option) => option.value)
export const PAGE_SIZE = 12

function positiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

function money(value) {
  if (value == null || value === '') return ''
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed >= 0 ? String(parsed) : ''
}

const CATEGORY_VALUES = ['android', 'laptop', 'accessories']

export function readFilters(searchParams, { routeBrand = null, routeCategory = null } = {}) {
  const rawBrand = (searchParams.get('brand') || '').trim().toLowerCase()
  const brand = /^[a-z0-9-]{1,40}$/.test(rawBrand) ? rawBrand : ''
  const rawCategory = (searchParams.get('category') || '').trim().toLowerCase()
  const category = CATEGORY_VALUES.includes(rawCategory) ? rawCategory : ''
  const rawCondition = (searchParams.get('condition') || '').toLowerCase()
  const condition = CONDITION_VALUES.includes(rawCondition) ? rawCondition : ''
  const rawSort = (searchParams.get('sort') || '').toLowerCase()
  const sort = SORT_VALUES.includes(rawSort) ? rawSort : 'newest'

  return {
    brand: brand || routeBrand || '',
    category: category || routeCategory || '',
    condition,
    storage: (searchParams.get('storage') || '').slice(0, 16),
    ram: (searchParams.get('ram') || '').slice(0, 16),
    colour: (searchParams.get('colour') || '').slice(0, 32),
    branch: (searchParams.get('branch') || '').toLowerCase().slice(0, 40),
    minPrice: money(searchParams.get('minPrice')),
    maxPrice: money(searchParams.get('maxPrice')),
    q: (searchParams.get('q') || '').slice(0, 80),
    sort,
    page: positiveInt(searchParams.get('page'), 1),
  }
}

export function toApiParams(filters) {
  const params = {
    sort: filters.sort,
    page: filters.page,
    pageSize: PAGE_SIZE,
  }
  if (filters.brand) params.brand = filters.brand
  if (filters.category) params.category = filters.category
  if (filters.condition) params.condition = filters.condition
  if (filters.storage) params.storage = filters.storage
  if (filters.ram) params.ram = filters.ram
  if (filters.colour) params.colour = filters.colour
  if (filters.branch) params.branch = filters.branch
  if (filters.minPrice !== '') params.minPrice = filters.minPrice
  if (filters.maxPrice !== '') params.maxPrice = filters.maxPrice
  if (filters.q.trim()) params.q = filters.q.trim()
  return params
}
