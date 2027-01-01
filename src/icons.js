export const isBuiltInIcon = value => typeof value === 'string' && /^(?:i|ic)-[\w-]+$/.test(value)
export const isImageIcon = value => typeof value === 'string' && value.length > 0 && (
  /^(?:[a-z][\w+.-]*:|\/\/)/i.test(value)
  || /[\\/]/.test(value)
  || /\.(?:svg|png|jpe?g|gif|webp|ico|avif)(?:[?#].*)?$/i.test(value)
)
export function iconSource(site, value) {
  if (typeof value !== 'string') return ''
  return /^(?:[a-z][\w+.-]*:|\/\/)/i.test(value) ? value : site.base + value.replace(/^\/+/, '')
}
