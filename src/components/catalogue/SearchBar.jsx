import { useState } from 'react'
import { Search, X } from 'lucide-react'

export default function SearchBar({
  value,
  onSearch,
  placeholder = 'Search brand, model or product',
}) {
  const [text, setText] = useState(value ?? '')

  function handleSubmit(event) {
    event.preventDefault()
    onSearch(text.trim())
  }

  function handleClear() {
    setText('')
    onSearch('')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2"
    >
      <Search className="h-4 w-4 shrink-0 text-gray-500" />
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        aria-label="Search products"
        className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
      />
      {text && (
        <button type="button" onClick={handleClear} aria-label="Clear search">
          <X className="h-4 w-4 text-gray-400 hover:text-gray-600" />
        </button>
      )}
    </form>
  )
}
