import { ChevronLeft, ChevronRight } from 'lucide-react'

function pageWindow(current, total) {
  const pages = []
  const start = Math.max(1, current - 1)
  const end = Math.min(total, current + 1)

  if (start > 1) {
    pages.push(1)
    if (start > 2) pages.push('start-ellipsis')
  }
  for (let page = start; page <= end; page += 1) pages.push(page)
  if (end < total) {
    if (end < total - 1) pages.push('end-ellipsis')
    pages.push(total)
  }
  return pages
}

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null

  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 transition hover:border-purple-300 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {pageWindow(page, totalPages).map((entry, index) =>
        typeof entry === 'number' ? (
          <button
            key={entry}
            type="button"
            onClick={() => onChange(entry)}
            aria-current={entry === page ? 'page' : undefined}
            className={`h-9 min-w-9 rounded-full px-3 text-sm font-semibold transition ${
              entry === page
                ? 'bg-purple-600 text-white'
                : 'border border-gray-200 bg-white text-gray-700 hover:border-purple-300'
            }`}
          >
            {entry}
          </button>
        ) : (
          <span key={`${entry}-${index}`} className="px-1 text-gray-400">
            …
          </span>
        )
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 transition hover:border-purple-300 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  )
}
