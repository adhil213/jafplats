import { useState } from 'react'
import { Search, MessageCircle, Menu, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const logo = '/logo.webp'

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'iPhone', to: '/iphone' },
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

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          <button className="text-gray-800 hover:text-purple-600" aria-label="Search">
            <Search className="h-5 w-5" />
          </button>
          <button className="hidden items-center gap-2 rounded-full bg-purple-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-purple-300 transition hover:bg-purple-700 sm:flex">
            <MessageCircle className="h-4 w-4" />
            Enquire Now
          </button>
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
          <button className="flex items-center justify-center gap-2 rounded-full bg-purple-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-purple-300 transition hover:bg-purple-700">
            <MessageCircle className="h-4 w-4" />
            Enquire Now
          </button>
        </nav>
      )}
    </header>
  )
}