export default function LoadingState({ count = 8 }) {
  return (
    <div
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"
      aria-busy="true"
      aria-live="polite"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-gray-100 bg-white p-3 motion-reduce:animate-none"
        >
          <div className="h-36 rounded-xl bg-gray-100 sm:h-44" />
          <div className="mt-3 h-3 w-2/3 rounded bg-gray-100" />
          <div className="mt-2 h-3 w-1/2 rounded bg-gray-100" />
          <div className="mt-2 h-3 w-1/3 rounded bg-gray-100" />
        </div>
      ))}
      <span className="sr-only">Loading products</span>
    </div>
  )
}
