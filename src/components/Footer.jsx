import { Link } from 'react-router-dom'
import { ArrowUp, ArrowUpRight, MapPin, MessageCircle, Phone } from 'lucide-react'
import { DEFAULT_WHATSAPP_NUMBER, toWhatsAppNumber } from '../lib/whatsapp'

const shopLinks = [
  { label: 'All products', to: '/products' },
  { label: 'iPhone', to: '/iphone' },
  { label: 'Android', to: '/android' },
  { label: 'Laptops', to: '/laptop' },
  { label: 'Accessories', to: '/accessories' },
]

const supportLinks = [
  { label: 'Brand new phones', to: '/products?condition=new' },
  { label: 'Pre-owned phones', to: '/products?condition=used' },
  { label: 'Lowest price first', to: '/products?sort=price_asc' },
]

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  const whatsappNumber = toWhatsAppNumber(DEFAULT_WHATSAPP_NUMBER)
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Hi JAF Planet, I would like to know more about your phones.'
  )}`
  const phoneHref = `tel:+${whatsappNumber}`

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="mt-12 px-3 pb-6 sm:mt-16 sm:px-10 sm:pb-8">
      <div className="rounded-2xl bg-neutral-950 px-4 py-7 text-neutral-400 shadow-xl shadow-neutral-900/10 sm:rounded-3xl sm:px-10 sm:py-10">
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-10 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
          <div className="col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-sm font-extrabold text-white">
                J
              </span>
              <span className="text-lg font-extrabold tracking-tight text-white">
                JAF Planet
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed sm:mt-4 sm:text-sm">
              Brand new and pre-owned smartphones with transparent pricing. Enquire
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
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-white sm:text-xs">
              Get in touch
            </h2>
            <ul className="mt-3 space-y-2.5 text-[13px] sm:mt-4 sm:space-y-3 sm:text-sm">
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-2.5 transition hover:text-red-400"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-red-500" />
                  <span>WhatsApp us</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                </a>
              </li>
              <li>
                <a
                  href={phoneHref}
                  className="flex items-center gap-2.5 transition hover:text-red-400"
                >
                  <Phone className="h-4 w-4 shrink-0 text-red-500" />
                  <span>{DEFAULT_WHATSAPP_NUMBER}</span>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-red-500" />
                <span>Calicut, Kerala</span>
              </li>
            </ul>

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
