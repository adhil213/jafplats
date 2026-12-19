import { useEffect, useState } from 'react'
import { MapPin, MessageCircle, Phone } from 'lucide-react'
import { getPublicBranches } from '../api/catalogue'
import { buildGeneralWhatsAppHref } from '../lib/whatsapp'
import { useSeo } from '../lib/useSeo'

function displayPhone(value) {
  const digits = String(value ?? '').replace(/\D/g, '')
  return digits.length === 10 ? `+91 ${digits}` : digits ? `+${digits}` : ''
}

export default function Contact() {
  const [branches, setBranches] = useState([])

  useEffect(() => {
    const controller = new AbortController()
    getPublicBranches({ signal: controller.signal })
      .then((items) => setBranches(items))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  useSeo({
    title: 'Contact JAF Planet',
    description:
      'Contact JAF Planet branches in Calicut, Sultan Bathery, and Kunnamangalam. Message on WhatsApp or get directions to your nearest branch.',
    canonicalPath: '/contact',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: 'Contact JAF Planet',
      url: 'https://jafplanet.com/contact',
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
          <p className="text-xs font-semibold tracking-[0.3em] text-red-600 uppercase">Contact</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-gray-950 sm:text-5xl">
            Contact JAF Planet
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
            For product availability, pricing, and enquiries, message the branch you want to visit.
            Each branch WhatsApp number is listed below.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {branches.map((branch) => (
            <div key={branch.id}>
              <article className="h-full rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-gray-950">{branch.name}</h2>

                {branch.locationText ? (
                  <div className="mt-4 flex items-start gap-3 text-sm leading-6 text-gray-600">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                    <span>{branch.locationText}</span>
                  </div>
                ) : null}

                {branch.whatsappNumber ? (
                  <div className="mt-3 flex items-center gap-3 text-sm text-gray-700">
                    <Phone className="h-4 w-4 shrink-0 text-red-500" />
                    <a href={`tel:+${String(branch.whatsappNumber).replace(/\D/g, '')}`} className="hover:text-red-600">
                      {displayPhone(branch.whatsappNumber)}
                    </a>
                  </div>
                ) : null}

                <div className="mt-6 flex flex-wrap gap-3">
                  {branch.whatsappNumber ? (
                    <a
                      href={buildGeneralWhatsAppHref(branch.whatsappNumber, branch.name)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Message on WhatsApp
                    </a>
                  ) : null}
                  {branch.locationUrl ? (
                    <a
                      href={branch.locationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-red-200 hover:text-red-600"
                    >
                      <MapPin className="h-4 w-4" />
                      Get directions
                    </a>
                  ) : null}
                </div>
              </article>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-sm leading-7 text-gray-700">
            For a specific product, use the WhatsApp enquiry button on that product page so the branch receives the model and variant details automatically.
          </div>
        </div>
      </section>
    </main>
  )
}
