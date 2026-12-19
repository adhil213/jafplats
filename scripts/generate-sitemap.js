import fs from 'node:fs/promises'
import path from 'node:path'

const DEFAULT_SITE_URL = 'https://jafplanet.com'
const PUBLIC_PATHS = ['/', '/products', '/iphone', '/samsung', '/oneplus', '/android', '/laptop', '/accessories', '/about', '/contact']
const DEFAULT_API_BASE = 'https://jafplantsserver.onrender.com'

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function toIsoDate(value) {
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function normalizeSiteUrl(value) {
  const raw = String(value || DEFAULT_SITE_URL).trim()
  return raw.replace(/\/+$/, '') || DEFAULT_SITE_URL
}

async function fetchJson(url) {
  const response = await fetch(url, { headers: { accept: 'application/json' } })
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}) for ${url}`)
  }
  return response.json()
}

async function loadProductUrls(apiBase) {
  const pageSize = 48
  let page = 1
  let totalPages = 1
  const byId = new Map()

  while (page <= totalPages) {
    const url = new URL(`${apiBase}/products`)
    url.searchParams.set('page', String(page))
    url.searchParams.set('pageSize', String(pageSize))
    url.searchParams.set('sort', 'newest')

    const data = await fetchJson(url)
    const items = Array.isArray(data?.items) ? data.items : []
    for (const item of items) {
      const productId = item?.productId
      if (!productId || byId.has(productId)) continue
      byId.set(productId, { productId, lastmod: toIsoDate(item.createdAt) })
    }

    totalPages = Number.isFinite(data?.totalPages) && data.totalPages > 0 ? data.totalPages : page
    if (items.length === 0) break
    page += 1
  }

  return [...byId.values()]
}

async function main() {
  const outputArg = process.argv[2]
  if (!outputArg) throw new Error('Usage: node scripts/generate-sitemap.js <output-file>')

  const outputPath = path.resolve(process.cwd(), outputArg)
  const siteUrl = normalizeSiteUrl(process.env.SITEMAP_SITE_URL)
  const apiBase = String(process.env.SITEMAP_API_BASE_URL || DEFAULT_API_BASE).trim().replace(/\/+$/, '')

  const products = await loadProductUrls(apiBase)
  const urls = [
    ...PUBLIC_PATHS.map((pathname) => ({
      loc: `${siteUrl}${pathname}`,
      changefreq: 'daily',
      priority: pathname === '/' ? '1.0' : '0.8',
    })),
    ...products.map((product) => ({
      loc: `${siteUrl}/product/${encodeURIComponent(product.productId)}`,
      lastmod: product.lastmod,
      changefreq: 'weekly',
      priority: '0.7',
    })),
  ]

  const body = urls
    .map((url) => {
      const lastmod = url.lastmod ? `<lastmod>${escapeXml(url.lastmod)}</lastmod>` : ''
      return `<url><loc>${escapeXml(url.loc)}</loc>${lastmod}<changefreq>${url.changefreq}</changefreq><priority>${url.priority}</priority></url>`
    })
    .join('')

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    body +
    '</urlset>\n'

  await fs.mkdir(path.dirname(outputPath), { recursive: true })
  await fs.writeFile(outputPath, xml, 'utf8')
  console.log(`sitemap.xml generated with ${urls.length} URLs -> ${outputPath}`)
}

main().catch((error) => {
  console.error(error.message || error)
  process.exit(1)
})