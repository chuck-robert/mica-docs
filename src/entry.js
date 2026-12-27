// Only negotiate at the root. Explicit locale/version URLs stay shareable.
export function preferredLocale(config,cookie='',accept='') {
  const saved = /(?:^|;\s*)mica-docs-locale=([\w.-]+)/.exec(cookie)?.[1]
  let locale = config.locales.find(l=>l.id===saved)?.id
  if (!locale && config.defaultLocale==='auto') {
    const langs = accept.split(',').map(item=>{
      const [lang,weight='q=1']=item.trim().split(';')
      return {lang:lang.toLowerCase(),q:Number(weight.replace(/\s*q=/,''))}
    }).filter(item=>item.q>0).sort((a,b)=>b.q-a.q)
    for (const {lang} of langs) {
      locale=config.locales.find(l=>l.id.toLowerCase()===lang)?.id ||
        config.locales.find(l=>l.id.split('-')[0].toLowerCase()===lang.split('-')[0])?.id
      if (locale) break
    }
  }
  return locale || config.fallbackLocale
}

export function landing(config,cookie='',accept='') {
  const locale=preferredLocale(config,cookie,accept)
  const scope=config.scopes.find(s=>s.edition===config.defaultVersion && s.locale===locale)
  return config.base+scope.prefix+(scope.prefix ? 'index.html' : 'introduction.html')
}

