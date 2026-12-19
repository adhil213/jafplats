import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import { getCatalogue } from '../api/catalogue'
import { readFilters, toApiParams } from '../lib/filters'
import { useSeo } from '../lib/useSeo'
import CatalogueFilters from '../components/catalogue/CatalogueFilters'
import EmptyState from '../components/catalogue/EmptyState'
import LoadingState from '../components/catalogue/LoadingState'
import Pagination from '../components/catalogue/Pagination'
import ProductGrid from '../components/catalogue/ProductGrid'
import SearchBar from '../components/catalogue/SearchBar'
import SortControl from '../components/catalogue/SortControl'

const PAGE_COPY = {
  apple: {
    title: 'iPhones',
    eyebrow: 'Apple',
    description: 'Genuine iPhones, Brand New and Pre Owned, with live branch availability.',
  },
  samsung: {
    title: 'Samsung Phones',
    eyebrow: 'Samsung',
    description: 'Samsung phones with transparent pricing and live branch availability.',
  },
  oneplus: {
    title: 'OnePlus Phones',
    eyebrow: 'OnePlus',
    description: 'OnePlus phones with transparent pricing and live branch availability.',
  },
  android: {
    title: 'Android Phones',
    eyebrow: 'Android',
    description: 'Explore Android phones with live branch availability.',
  },
  laptop: {
    title: 'Laptops',
    eyebrow: 'Laptops',
    description: 'Browse laptops with live branch availability.',
  },
  accessories: {
    title: 'Accessories',
    eyebrow: 'Accessories',
    description: 'Browse accessories with live branch availability.',
  },
  default: {
    title: 'All Products',
    eyebrow: 'JAF Planet',
    description: 'Browse Brand New and Pre Owned phones with live branch availability.',
  },
}

export default function Catalogue({ routeBrand = null, category = null }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [result, setResult] = useState({ key: null, data: null, error: '' })
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [retryToken, setRetryToken] = useState(0)
  const [resetToken, setResetToken] = useState(0)

  const filters = useMemo(
    () => readFilters(searchParams, { routeBrand, routeCategory: category }),
    [searchParams, routeBrand, category]
  )
  const apiParams = useMemo(() => toApiParams(filters), [filters])
  const requestKey = `${JSON.stringify(apiParams)}|${retryToken}`
  const copy = PAGE_COPY[category || routeBrand] ?? PAGE_COPY.default

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    getCatalogue(apiParams, { signal: controller.signal })
      .then((data) => {
        if (active) setResult({ key: requestKey, data, error: '' })
      })
      .catch((err) => {
        if (active && err.name !== 'AbortError') {
          setResult({ key: requestKey, data: null, error: err.message })
        }
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [apiParams, requestKey])

  const loading = result.key !== requestKey
  const data = result.data
  const error = loading ? '' : result.error

  const activeFilterCount = [
    filters.brand && filters.brand !== routeBrand,
    filters.category && filters.category !== category,
    filters.condition,
    filters.storage,
    filters.colour,
    filters.branch,
    filters.minPrice !== '' || filters.maxPrice !== '',
    filters.q.trim(),
  ].filter(Boolean).length
  const hasFilters = activeFilterCount > 0 || filters.page > 1
  const canonicalPath = window.location.pathname
  const basePath = 'https://jafplanet.com' + canonicalPath
  const isCategoryPath = ['/products', '/iphone', '/android', '/laptop', '/accessories'].includes(canonicalPath)
  const categorySchema =
    isCategoryPath && !hasFilters
      ? {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `${copy.title} | JAF Planet`,
          description: copy.description,
          url: basePath,
          isPartOf: { '@type': 'WebSite', name: 'JAF Planet', url: 'https://jafplanet.com/' },
        }
      : null

  useSeo({
    title: hasFilters ? `${copy.title} | Browse | JAF Planet` : `${copy.title} | JAF Planet`,
    description: copy.description,
    canonicalPath,
    noindex: hasFilters,
    jsonLd: categorySchema,
    jsonLdId: 'catalogue',
  })

  function commit(next) {
    const params = new URLSearchParams()
    if (next.brand && next.brand !== routeBrand) params.set('brand', next.brand)
    if (next.category && next.category !== category) params.set('category', next.category)
    if (next.condition) params.set('condition', next.condition)
    if (next.storage) params.set('storage', next.storage)
    if (next.colour) params.set('colour', next.colour)
    if (next.branch) params.set('branch', next.branch)
    if (next.minPrice !== '') params.set('minPrice', next.minPrice)
    if (next.maxPrice !== '') params.set('maxPrice', next.maxPrice)
    if (next.q.trim()) params.set('q', next.q.trim())
    if (next.sort && next.sort !== 'newest') params.set('sort', next.sort)
    if (next.page > 1) params.set('page', String(next.page))
    setSearchParams(params)
  }

  function updateFilters(patch) {
    commit({ ...filters, ...patch, page: patch.page ?? 1 })
  }

  function resetFilters() {
    setSearchParams(new URLSearchParams())
    setResetToken((value) => value + 1)
  }

  function changePage(page) {
    updateFilters({ page })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
            {copy.eyebrow}
          </p>
          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">{copy.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-gray-600">{copy.description}</p>
        </div>

        <div className="w-full md:max-w-sm">
          <SearchBar
            key={`${filters.q}:${resetToken}`}
            value={filters.q}
            onSearch={(q) => updateFilters({ q })}
          />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-sm text-gray-600" aria-live="polite">
          {loading ? 'Loading products…' : `${data?.total ?? 0} products found`}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
          <SortControl value={filters.sort} onChange={(sort) => updateFilters({ sort })} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <CatalogueFilters
              key={`${filters.minPrice}:${filters.maxPrice}:${resetToken}`}
              facets={data?.facets}
              filters={filters}
              showBrand={!routeBrand}
              showCategory={!category}
              onChange={updateFilters}
              onReset={resetFilters}
            />
          </div>
        </aside>

        <div>
          {error ? (
            <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
              <p className="text-lg font-semibold text-gray-900">Could not load products</p>
              <p className="mt-1 text-sm text-gray-600">Please check your connection and try again.</p>
              <button
                type="button"
                onClick={() => setRetryToken((value) => value + 1)}
                className="mt-4 rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          ) : !data || (loading && !data.items?.length) ? (
            <LoadingState />
          ) : data.items?.length ? (
            <>
              <ProductGrid items={data.items} loading={loading} />
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                onChange={changePage}
              />
            </>
          ) : (
            <EmptyState onReset={activeFilterCount > 0 ? resetFilters : undefined} />
          )}
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/30 lg:hidden">
          <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl">
            <CatalogueFilters
              key={`${filters.minPrice}:${filters.maxPrice}:${resetToken}`}
              facets={data?.facets}
              filters={filters}
              showBrand={!routeBrand}
              showCategory={!category}
              onChange={(patch) => {
                updateFilters(patch)
                setFiltersOpen(false)
              }}
              onReset={() => {
                resetFilters()
                setFiltersOpen(false)
              }}
              onClose={() => setFiltersOpen(false)}
            />
          </div>
        </div>
      )}
    </section>
  )
}
