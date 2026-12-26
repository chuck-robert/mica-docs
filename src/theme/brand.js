import jelly from './brand/jelly.svg'
import folio from './logo.svg'
import prism from './brand/prism.svg'
import ink from './brand/ink.svg'
export function brandLogo(site, choice=site.logo) {
  const marks={jelly,folio,prism,ink}
  if(!choice) return jelly
  if(Object.hasOwn(marks,choice)) return marks[choice]
  return /^(https?:|\/\/)/.test(choice)?choice:site.base+choice.replace(/^\//,'')
}
