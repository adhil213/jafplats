import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MapPin, MessageCircle, Phone } from 'lucide-react'
import { getPublicBranches } from '../api/catalogue'
import { buildGeneralWhatsAppHref } from '../lib/whatsapp'
import { useSeo } from '../lib/useSeo'

function displayPhone(value) {
  const digits = String(value ?? '').replace(/\D/g, '')
  return digits.length === 10 ? `+91 ${digits}` : digits ? `+${digits}` : ''
}

export default function About() {
  const [branches, setBranches] = useState([])

  useEffect(() => {
    const controller = new AbortController()
    getPublicBranches({ signal: controller.signal })
      .then((items) => setBranches(items))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  useSeo({
    title: 'About JAF Planet',
    description:
      'Learn about JAF Planet, a Kerala mobile and gadget store with live product availability across Calicut, Sultan Bathery, and Kunnamangalam branches.',
    canonicalPath: '/about',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About JAF Planet',
      url: 'https://jafplanet.com/about',
      about: {
        '@type': 'Organization',
        name: 'JAF Planet',
        url: 'https://jafplanet.com',
      },
    },
  })

  return (
    <main className="min-h-[70vh] bg-[#f5f7fa] px-5 pb-14 sm:px-10">
      <section className="mx-auto max-w-6xl pt-10 sm:pt-14">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-red-600 uppercase">About us</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-gray-950 sm:text-5xl">
            JAF Planet
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
            JAF Planet is a Kerala mobile and gadget store offering Brand New and Pre Owned phones,
            laptops, and accessories. Browse live product listings online, check availability by
            branch, and enquire directly on WhatsApp.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              title: 'Live catalogue',
              text: 'Products, pricing, and availability are managed from our catalogue so you can see what is currently listed.',
            },
            {
              title: 'Brand New & Pre Owned',
              text: 'Find Brand New devices and Pre Owned options with listing details like condition, storage, and colour where available.',
            },
            {
              title: 'Branch enquiries',
              text: 'Each product enquiry goes to the selected branch on WhatsApp for availability and final price confirmation.',
            },
          ].map((item) => (
            <div key={item.title}>
              <div className="h-full rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-950">{item.title}</h2>
                <p className="mt-3 text-sm leading-7 text-gray-600">{item.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-red-600 uppercase">Our branches</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-950 sm:text-3xl">Visit or message a branch</h2>
            </div>
            <Link to="/contact" className="hidden items-center gap-2 text-sm font-semibold text-red-600 hover:text-red-700 sm:inline-flex">
              Contact page <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {branches.map((branch) => (
            <div key={branch.id}>
              <article className="h-full rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                <p className="text-lg font-semibold text-gray-950">{branch.name}</p>
                {branch.locationText ? (
                  <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-gray-600">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                    <span>{branch.locationText}</span>
                  </p>
                ) : null}
                {branch.whatsappNumber ? (
                  <p className="mt-3 flex items-center gap-2 text-sm text-gray-700">
                    <Phone className="h-4 w-4 text-red-500" />
                    <span>{displayPhone(branch.whatsappNumber)}</span>
                  </p>
                ) : null}
                <div className="mt-5 flex flex-wrap gap-3">
                  {branch.whatsappNumber ? (
                    <a
                      href={buildGeneralWhatsAppHref(branch.whatsappNumber, branch.name)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                  ) : null}
                  {branch.locationUrl ? (
                    <a
                      href={branch.locationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-red-200 hover:text-red-600"
                    >
                      <MapPin className="h-4 w-4" />
                      Directions
                    </a>
                  ) : null}
                </div>
              </article>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <div className="rounded-3xl bg-gray-950 px-6 py-8 text-white sm:px-8">
            <h2 className="text-2xl font-bold">Browse the latest listings</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-300">
              Check current phones, laptops, and accessories, then message a branch for availability.
            </p>
            <Link
              to="/products"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
            >
              View products <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
