import ProductCard from './ProductCard'

export default function ProductGrid({ items = [], loading = false }) {
  return (
    <div
      aria-busy={loading}
      className={`grid grid-cols-2 gap-3 transition-opacity duration-200 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 ${
        loading ? 'opacity-60' : 'opacity-100'
      }`}
    >
      {items.map((item) => (
        <ProductCard key={item.id} item={item} />
      ))}
    </div>
  )
}
