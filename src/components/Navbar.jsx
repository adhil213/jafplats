import { Apple, Search, MessageCircle } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'iPhone', to: '/iphone' },
]

export default function Navbar() {
  return (
    <header className="flex items-center justify-between px-6 py-4 sm:px-10">
      <NavLink to="/" className="flex items-center gap-2 text-lg font-bold text-gray-900">
        <Apple className="h-5 w-5 fill-gray-900" />
        iStore Hub
      </NavLink>

      <nav className="hidden items-center gap-8 md:flex">
        {navLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) =>
              `border-b-2 pb-1 text-sm font-medium transition ${
                isActive
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-800 hover:text-purple-600'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-4">
        <button className="text-gray-800 hover:text-purple-600" aria-label="Search">
          <Search className="h-5 w-5" />
        </button>
        <button className="flex items-center gap-2 rounded-full bg-purple-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-purple-300 transition hover:bg-purple-700">
          <MessageCircle className="h-4 w-4" />
          Enquire Now
        </button>
      </div>
    </header>
  )
}
