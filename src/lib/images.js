export function optimizedImage(
  url,
  { width, height, quality = 'auto', format = 'auto', crop = 'limit' } = {}
) {
  if (!url || typeof url !== 'string') return url || ''
  const marker = '/image/upload/'
  const index = url.indexOf(marker)
  if (index === -1) return url

  const transforms = [`f_${format}`, `q_${quality}`, `c_${crop}`]
  if (width) transforms.push(`w_${Math.round(width)}`)
  if (height) transforms.push(`h_${Math.round(height)}`)
  if (width || height) transforms.push('dpr_auto')

  return `${url.slice(0, index + marker.length)}${transforms.join(',')}/${url.slice(index + marker.length)}`
}
