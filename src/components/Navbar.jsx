import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useAdminAuth } from '../lib/adminAuthContext'

const logo = '/logo.webp'

const publicLinks = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'iPhone', to: '/iphone' },
]

const adminLink = { label: 'Admin', to: '/admin' }

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, loading } = useAdminAuth()
  const navLinks = !loading && user ? [...publicLinks, adminLink] : publicLinks

  const linkClass = ({ isActive }) =>
    `border-b-2 pb-1 text-sm font-medium transition ${
      isActive
        ? 'border-red-600 text-red-600'
        : 'border-transparent text-gray-800 hover:text-red-600'
    }`

  return (
    <header className="px-5 py-3 sm:px-10">
      <div className="flex items-center justify-between">
        <NavLink to="/" onClick={() => setOpen(false)} className="flex items-center">
          <img
            src={logo}
            alt="JAF Planet - Switch on Happiness"
            width={80}
            height={80}
            decoding="async"
            className="h-16 w-16 rounded-full object-cover sm:h-20 sm:w-20"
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
            className="hidden rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-red-300 transition hover:bg-red-700 sm:flex"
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
        <nav className="mt-4 flex flex-col gap-3 border-t border-red-100 pt-4 md:hidden">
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
            className="flex items-center justify-center rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-red-300 transition hover:bg-red-700"
          >
            Browse Phones
          </Link>
        </nav>
      )}
    </header>
  )
}
