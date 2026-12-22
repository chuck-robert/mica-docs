export function openGraph(page,site) {
  return {
    'og:type':page.system?'website':'article','og:title':page.title,'og:site_name':site.title,
    'og:description':page.description || page.title,'og:url':page.canonical,
    'og:locale':page.locale.replaceAll('-','_'),'og:image':page.shareImage,
    'og:image:alt':page.coverAlt || page.title
  }
}

