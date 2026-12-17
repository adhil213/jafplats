import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, ArrowUpRight, MapPin, MessageCircle, Phone } from 'lucide-react'
import { getPublicBranches } from '../api/catalogue'
import { DEFAULT_WHATSAPP_NUMBER, toWhatsAppNumber } from '../lib/whatsapp'

const shopLinks = [
  { label: 'All products', to: '/products' },
  { label: 'iPhone', to: '/iphone' },
  { label: 'Android', to: '/android' },
  { label: 'Laptops', to: '/laptop' },
  { label: 'Accessories', to: '/accessories' },
]

const supportLinks = [
  { label: 'Brand New phones', to: '/products?condition=new' },
  { label: 'Pre Owned phones', to: '/products?condition=used' },
  { label: 'Lowest price first', to: '/products?sort=price_asc' },
]

const CURRENT_YEAR = new Date().getFullYear()
const logo = `${import.meta.env.BASE_URL}logo.png`

function formatBranchNumber(value) {
  const raw = String(value ?? '').replace(/\D/g, '')
  if (raw.length === 10) return `+91 ${raw.slice(0, 5)} ${raw.slice(5)}`
  if (raw.length === 12 && raw.startsWith('91')) {
    return `+91 ${raw.slice(2, 7)} ${raw.slice(7)}`
  }
  return String(value ?? '')
}

export default function Footer() {
  const [branches, setBranches] = useState([])
  const whatsappNumber = toWhatsAppNumber(DEFAULT_WHATSAPP_NUMBER)
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Hi JAF Planet, I would like to know more about your phones.'
  )}`
  const phoneHref = `tel:+${whatsappNumber}`

  useEffect(() => {
    const controller = new AbortController()
    getPublicBranches({ signal: controller.signal })
      .then((items) => setBranches(items))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="mt-12 px-3 pb-6 sm:mt-16 sm:px-10 sm:pb-8">
      <div className="rounded-2xl bg-neutral-950 px-4 py-7 text-neutral-400 shadow-xl shadow-neutral-900/10 sm:rounded-3xl sm:px-10 sm:py-10">
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-10 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
          <div className="col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1">
                <img
                  src={logo}
                  alt="JAF Planet"
                  width={40}
                  height={40}
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-white">
                JAF Planet
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed sm:mt-4 sm:text-sm">
              Brand New and Pre Owned smartphones with transparent pricing. Enquire
              directly on WhatsApp and get a reply from a real person.
            </p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-red-500 sm:mt-4 sm:text-xs">
              Switch on Happiness
            </p>
          </div>

          <div className="min-w-0">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-white sm:text-xs">
              Shop
            </h2>
            <ul className="mt-3 space-y-2 text-[13px] sm:mt-4 sm:space-y-2.5 sm:text-sm">
              {shopLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="block transition hover:text-red-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-white sm:text-xs">
              Explore
            </h2>
            <ul className="mt-3 space-y-2 text-[13px] sm:mt-4 sm:space-y-2.5 sm:text-sm">
              {supportLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="block transition hover:text-red-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 min-w-0 lg:col-span-1">
            

            {branches.length > 0 && (
              <div className="mt-4 border-t border-white/10 pt-4">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-white">
                  Our branches
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {branches.map((branch) => {
                    const number = toWhatsAppNumber(branch.whatsappNumber)
                    const branchHref = `https://wa.me/${number}`
                    return (
                      <li
                        key={branch.slug || branch.name}
                        className="rounded-xl border border-white/10 bg-white/5 p-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-white">
                              {branch.name}
                            </p>
                            {branch.locationText && (
                              <p className="mt-1 text-[11px] leading-snug text-neutral-400">
                                {branch.locationText}
                              </p>
                            )}
                          </div>
                        </div>
                        <a
                          href={`tel:+${number}`}
                          className="mt-2 inline-flex items-center gap-2 text-[13px] font-semibold text-white transition hover:text-red-400"
                        >
                          <Phone className="h-3.5 w-3.5 text-red-500" />
                          {formatBranchNumber(branch.whatsappNumber)}
                        </a>
                        <a
                          href={branchHref}
                          target="_blank"
                          rel="noreferrer"
                          className="ml-3 inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-400 transition hover:text-red-400"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-red-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-red-900/30 transition hover:bg-red-700 sm:mt-5 sm:w-auto"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-[11px] sm:mt-10 sm:pt-6 sm:text-xs">
          <p>© {CURRENT_YEAR} JAF Planet. All rights reserved.</p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 font-semibold text-neutral-300 transition hover:border-red-500 hover:text-white"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            Back to top
          </button>
        </div>
      </div>
    </footer>
  )
}
