import { Link } from 'react-router-dom'

const links = [
  { label: 'All products', to: '/products' },
  { label: 'iPhone', to: '/iphone' },
  { label: 'Samsung', to: '/samsung' },
  { label: 'OnePlus', to: '/oneplus' },
]

export default function EmptyState({ onReset }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
      <p className="text-lg font-bold text-gray-900">No products listed yet</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
        Products are not currently listed for this selection. Please check back soon or browse
        another category.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-purple-300"
          >
            {link.label}
          </Link>
        ))}
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="rounded-full bg-purple-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-purple-700"
          >
            Reset filters
          </button>
        )}
      </div>
    </div>
  )
}
