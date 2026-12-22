// Only negotiate at the root. Explicit locale/version URLs stay shareable.
export function landing(config,cookie='',accept='') {
  const saved = /(?:^|;\s*)mica-docs-locale=([\w.-]+)/.exec(cookie)?.[1]
  let locale = config.locales.find(l=>l.id===saved)?.id
  if (!locale && config.defaultLocale==='system') {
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
  const scope=config.scopes.find(s=>s.edition===config.defaultVersion && s.locale===(locale || config.fallbackLocale))
  return config.base+scope.prefix+(scope.prefix ? 'index.html' : 'introduction.html')
}

