import folio from './logo.svg'
import prism from './brand/prism.svg'
import ink from './brand/ink.svg'
export function brandLogo(site, choice=site.logo) {
  const marks={folio,prism,ink}
  if(!choice) return folio
  if(Object.hasOwn(marks,choice)) return marks[choice]
  return /^(https?:|\/\/)/.test(choice)?choice:site.base+choice.replace(/^\//,'')
}
