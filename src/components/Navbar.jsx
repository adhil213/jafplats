import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'

const logo = '/logo.webp'

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'iPhone', to: '/iphone' },
  { label: 'Samsung', to: '/samsung' },
  { label: 'OnePlus', to: '/oneplus' },
  { label: 'Admin', to: '/admin' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)

  const linkClass = ({ isActive }) =>
    `border-b-2 pb-1 text-sm font-medium transition ${
      isActive
        ? 'border-purple-600 text-purple-600'
        : 'border-transparent text-gray-800 hover:text-purple-600'
    }`

  return (
    <header className="px-5 py-3 sm:px-10">
      <div className="flex items-center justify-between">
        <NavLink to="/" onClick={() => setOpen(false)} className="flex items-center">
          <img
            src={logo}
            alt="JAF Planet - Switch on Happiness"
            width={56}
            height={56}
            decoding="async"
            className="h-12 w-12 rounded-full object-cover sm:h-14 sm:w-14"
          />
        </NavLink>

        <nav className="hidden items-center gap-6 md:flex lg:gap-8">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/products"
            className="hidden rounded-full bg-purple-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-purple-300 transition hover:bg-purple-700 sm:flex"
          >
            Browse Phones
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            className="text-gray-800 md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="mt-4 flex flex-col gap-3 border-t border-purple-100 pt-4 md:hidden">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setOpen(false)}
              className={linkClass}
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/products"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center rounded-full bg-purple-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-purple-300 transition hover:bg-purple-700"
          >
            Browse Phones
          </Link>
        </nav>
      )}
    </header>
  )
}
