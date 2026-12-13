import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  Plus,
  Search,
  Smartphone,
  Star,
  X,
} from 'lucide-react'
import { getAdminHomeFeatured, updateAdminHomeFeatured } from '../../api/admin'
import { optimizedImage } from '../../lib/images'

const MAX_FEATURED = 5

function imageUrl(product) {
  const image = (product.images || []).find(Boolean)
  if (!image) return ''
  return typeof image === 'string' ? image : image.url || ''
}

function searchText(product) {
  return [product.brand, product.model, product.name, product.code]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

function listingCount(product) {
  return (product.inventory?.length || 0) + (product.usedDevices?.length || 0)
}

export default function AdminHomeFeatured({ products = [] }) {
  const [productIds, setProductIds] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true

    getAdminHomeFeatured()
      .then((data) => {
        if (!active) return
        setProductIds(Array.isArray(data?.productIds) ? data.productIds : [])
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

  const productMap = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products]
  )
  const selectedProducts = productIds.map((id) => productMap.get(id)).filter(Boolean)
  const missingCount = productIds.length - selectedProducts.length
  const selectedSet = useMemo(() => new Set(productIds), [productIds])
  const searchTerm = search.trim().toLowerCase()
  const results = useMemo(
    () =>
      products
        .filter(
          (product) =>
            !selectedSet.has(product.id) &&
            (!searchTerm || searchText(product).includes(searchTerm))
        )
        .slice(0, 12),
    [products, selectedSet, searchTerm]
  )

  function addProduct(product) {
    setError('')
    setNotice('')

    if (productIds.includes(product.id)) return
    if (productIds.length >= MAX_FEATURED) {
      setError(`You can feature up to ${MAX_FEATURED} products.`)
      return
    }

    setProductIds((current) => [...current, product.id])
  }

  function removeProduct(id) {
    setError('')
    setNotice('')
    setProductIds((current) => current.filter((productId) => productId !== id))
  }

  function moveProduct(id, offset) {
    setNotice('')
    setProductIds((current) => {
      const index = current.indexOf(id)
      const nextIndex = index + offset
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current

      const next = [...current]
      const [moved] = next.splice(index, 1)
      next.splice(nextIndex, 0, moved)
      return next
    })
  }

  async function save() {
    setSaving(true)
    setError('')
    setNotice('')

    try {
      const validIds = productIds.filter((id) => productMap.has(id))
      const data = await updateAdminHomeFeatured(validIds)
      setProductIds(Array.isArray(data?.productIds) ? data.productIds : validIds)
      setNotice('Home picks saved.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
            <Star className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-gray-900">Home picks</h2>
            <p className="text-xs text-gray-500">
              Choose up to {MAX_FEATURED} products to feature on the home page.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">
            {productIds.length}/{MAX_FEATURED} selected
          </span>
          <button
            type="button"
            onClick={save}
            disabled={saving || loading || products.length === 0}
            className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save picks'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="mt-4 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      {loading ? (
        <p className="mt-4 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-500">
          Loading home picks...
        </p>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold text-gray-600">Selected products</h3>

            {selectedProducts.length === 0 ? (
              <div className="mt-2 rounded-xl border border-dashed border-gray-200 px-4 py-8 text-center">
                <Star className="mx-auto h-7 w-7 text-gray-300" strokeWidth={1.5} />
                <p className="mt-2 text-sm font-semibold text-gray-900">No products picked yet</p>
                <p className="mt-1 text-xs text-gray-500">
                  Add products from the list on the right.
                </p>
              </div>
            ) : (
              <div className="mt-2 divide-y divide-gray-100 rounded-xl border border-gray-100">
                {selectedProducts.map((product, index) => {
                  const image = imageUrl(product)

                  return (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 px-3 py-2.5"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-red-50 text-red-700">
                        {image ? (
                          <img
                            src={optimizedImage(image, { width: 96 })}
                            alt={`${product.brand} ${product.model}`}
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
                        <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                          {product.brand}
                        </p>
                        <p className="truncate text-sm font-bold text-gray-900">{product.model}</p>
                        <p className="truncate text-xs text-gray-500">
                          {product.name}
                          {product.isActive ? '' : ' - inactive'}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveProduct(product.id, -1)}
                          disabled={index === 0}
                          className="rounded-full p-1.5 text-gray-500 transition hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label={`Move ${product.model} up`}
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveProduct(product.id, 1)}
                          disabled={index === selectedProducts.length - 1}
                          className="rounded-full p-1.5 text-gray-500 transition hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label={`Move ${product.model} down`}
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeProduct(product.id)}
                          className="rounded-full p-1.5 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                          aria-label={`Remove ${product.model}`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {missingCount > 0 && (
              <p className="mt-2 rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                {missingCount} selected product{missingCount === 1 ? '' : 's'} no longer
                {missingCount === 1 ? ' exists' : ' exist'}. Save to remove them.
              </p>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold text-gray-600">Add products</h3>

            <label className="relative mt-2 block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search all products by brand, model, or code..."
                className="w-full rounded-full border border-gray-200 py-2 pl-9 pr-4 text-sm text-gray-900 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
              />
            </label>

            <div className="mt-2 max-h-72 overflow-y-auto rounded-xl border border-gray-100">
              {results.length === 0 ? (
                <p className="p-4 text-xs text-gray-500">
                  No matching products. Try a different search or remove a selected product.
                </p>
              ) : (
                results.map((product) => {
                  const image = imageUrl(product)
                  const count = listingCount(product)

                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => addProduct(product)}
                      disabled={productIds.length >= MAX_FEATURED}
                      className="flex w-full items-center gap-3 border-b border-gray-100 px-3 py-2.5 text-left transition last:border-0 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-gray-400">
                        {image ? (
                          <img
                            src={optimizedImage(image, { width: 80 })}
                            alt={`${product.brand} ${product.model}`}
                            loading="lazy"
                            decoding="async"
                            width="80"
                            height="80"
                            className="h-full w-full object-contain p-1"
                          />
                        ) : (
                          <Smartphone className="h-5 w-5" strokeWidth={1.5} />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-900">
                          {product.model}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {[product.brand, product.code, `${count} listing${count === 1 ? '' : 's'}`]
                            .filter(Boolean)
                            .join(' - ')}
                        </p>
                      </div>

                      <Plus className="h-4 w-4 shrink-0 text-red-600" />
                    </button>
                  )
                })
              )}
            </div>

            {productIds.length >= MAX_FEATURED && (
              <p className="mt-2 text-xs text-gray-500">
                Remove a selected product before adding another.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
