import { useState } from 'react'
import { X } from 'lucide-react'
import { BRAND_OPTIONS, CONDITION_OPTIONS, brandSlug } from '../../lib/filters'

function Pill({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        active
          ? 'border-red-600 bg-red-600 text-white'
          : 'border-gray-200 bg-white text-gray-700 hover:border-red-300'
      }`}
    >
      {children}
    </button>
  )
}

function Group({ title, children }) {
  return (
    <div>
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

const CATEGORY_OPTIONS = [
  { value: 'android', label: 'Android' },
  { value: 'laptop', label: 'Laptop' },
  { value: 'accessories', label: 'Accessories' },
]

export default function CatalogueFilters({
  facets,
  filters,
  onChange,
  onReset,
  showBrand = true,
  showCategory = true,
  onClose,
}) {
  const [minPrice, setMinPrice] = useState(filters.minPrice)
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice)

  const brandNames = facets?.brands?.length
    ? facets.brands
    : BRAND_OPTIONS.map((option) => option.name)
  const brands = [...new Map(brandNames.map((name) => [brandSlug(name), { name, slug: brandSlug(name) }])).values()]
  const storages = facets?.storages ?? []
  const colours = facets?.colours ?? []
  const branches = facets?.branches ?? []

  function toggle(key, value) {
    onChange({ [key]: filters[key] === value ? '' : value })
  }

  function applyPrice(event) {
    event.preventDefault()
    onChange({ minPrice, maxPrice })
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between lg:hidden">
        <h2 className="text-base font-bold text-gray-900">Filters</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close filters"
          className="text-gray-500 hover:text-gray-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-4 flex-1 space-y-6 overflow-y-auto pr-1">
        {showCategory && !filters.brand && (
          <Group title="Category">
            {CATEGORY_OPTIONS.map((option) => (
              <Pill
                key={option.value}
                active={filters.category === option.value}
                onClick={() => toggle('category', option.value)}
              >
                {option.label}
              </Pill>
            ))}
          </Group>
        )}

        {showBrand && (
          <Group title="Brand">
            {brands.map((option) => (
              <Pill
                key={option.slug}
                active={filters.brand === option.slug}
                onClick={() => toggle('brand', option.slug)}
              >
                {option.name}
              </Pill>
            ))}
          </Group>
        )}

        <Group title="Condition">
          {CONDITION_OPTIONS.map((option) => (
            <Pill
              key={option.value}
              active={filters.condition === option.value}
              onClick={() => toggle('condition', option.value)}
            >
              {option.label}
            </Pill>
          ))}
        </Group>

        {storages.length > 0 && (
          <Group title="Storage">
            {storages.map((storage) => (
              <Pill
                key={storage}
                active={filters.storage === storage}
                onClick={() => toggle('storage', storage)}
              >
                {storage}
              </Pill>
            ))}
          </Group>
        )}

        {colours.length > 0 && (
          <Group title="Colour">
            {colours.map((colour) => (
              <Pill
                key={colour}
                active={filters.colour === colour}
                onClick={() => toggle('colour', colour)}
              >
                {colour}
              </Pill>
            ))}
          </Group>
        )}

        {branches.length > 0 && (
          <Group title="Branch">
            {branches.map((branch) => (
              <Pill
                key={branch.slug}
                active={filters.branch === branch.slug}
                onClick={() => toggle('branch', branch.slug)}
              >
                {branch.name}
              </Pill>
            ))}
          </Group>
        )}

        <form onSubmit={applyPrice}>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">
            Price range
          </h3>
          <div className="flex items-center gap-2">
            <input
              inputMode="numeric"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value.replace(/\D/g, ''))}
              placeholder="Min"
              aria-label="Minimum price"
              className="w-full rounded-full border border-gray-200 px-3 py-2 text-sm outline-none focus:border-red-400"
            />
            <span className="text-gray-400">–</span>
            <input
              inputMode="numeric"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value.replace(/\D/g, ''))}
              placeholder="Max"
              aria-label="Maximum price"
              className="w-full rounded-full border border-gray-200 px-3 py-2 text-sm outline-none focus:border-red-400"
            />
          </div>
          <button
            type="submit"
            className="mt-2 w-full rounded-full bg-gray-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-gray-800"
          >
            Apply price
          </button>
        </form>
      </div>

      <div className="mt-4 flex gap-2 border-t border-gray-100 pt-4">
        <button
          type="button"
          onClick={onReset}
          className="flex-1 rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-red-300"
        >
          Reset filters
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex-1 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 lg:hidden"
        >
          Show results
        </button>
      </div>
    </div>
  )
}
