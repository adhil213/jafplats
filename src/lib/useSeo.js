import { useEffect } from 'react'

const SITE_URL = 'https://jafplanet.com'
const DEFAULT_IMAGE = `${SITE_URL}/logo.png`

function upsertMeta(selector, attributes) {
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement('meta')
    document.head.appendChild(element)
  }
  for (const [key, value] of Object.entries(attributes)) {
    element.setAttribute(key, value)
  }
  return element
}

function removeMeta(selector) {
  const element = document.head.querySelector(selector)
  if (element) element.remove()
}

function upsertLink(rel, href) {
  let link = document.head.querySelector(`link[rel="${rel}"]`)
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', rel)
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
  return link
}

function upsertJsonLd(id, value) {
  const selector = `script[data-seo-id="${id}"]`
  let script = document.head.querySelector(selector)
  if (!value) {
    if (script) script.remove()
    return null
  }
  if (!script) {
    script = document.createElement('script')
    script.type = 'application/ld+json'
    script.setAttribute('data-seo-id', id)
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify(value)
  return script
}

function absoluteUrl(pathOrUrl) {
  if (!pathOrUrl) return SITE_URL
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  const path = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`
  return `${SITE_URL}${path}`
}

export function useSeo({
  title,
  description,
  canonicalPath,
  image,
  type = 'website',
  noindex = false,
  jsonLd,
  jsonLdId = 'page',
} = {}) {
  useEffect(() => {
    const canonicalUrl = absoluteUrl(canonicalPath || window.location.pathname)
    const imageUrl = absoluteUrl(image || DEFAULT_IMAGE)
    const robots = noindex ? 'noindex, nofollow, noarchive' : 'index, follow'

    if (title) document.title = title

    if (description) {
      upsertMeta('meta[name="description"]', { name: 'description', content: description })
      upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description })
      upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description })
    } else {
      removeMeta('meta[name="description"]')
      removeMeta('meta[property="og:description"]')
      removeMeta('meta[name="twitter:description"]')
    }

    upsertMeta('meta[name="robots"]', { name: 'robots', content: robots })
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title || 'JAF Planet' })
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: type })
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl })
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: imageUrl })
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: 'JAF Planet' })
    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' })
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title || 'JAF Planet' })
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: imageUrl })

    upsertLink('canonical', canonicalUrl)
    upsertJsonLd(jsonLdId, jsonLd)
  }, [title, description, canonicalPath, image, type, noindex, jsonLd, jsonLdId])
}

export const SEO_SITE_URL = SITE_URL
