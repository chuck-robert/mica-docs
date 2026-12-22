export function external(href,site) {
  if (!/^(?:https?:)?\/\//i.test(href || '')) return false
  try { return new URL(href,site).origin!==new URL(site).origin } catch { return false }
}


export function localImage(src,base,images) {
  if (!src || !images) return src
  try {
    const url=new URL(src,base)
    if(url.origin!==new URL(base).origin || url.searchParams.has('original')) return src
    return images[url.pathname] ? images[url.pathname]+url.search+url.hash : src
  } catch {return src}
}
