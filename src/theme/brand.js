import jelly from './brand/jelly.svg'
import folio from './logo.svg'
import prism from './brand/prism.svg'
import ink from './brand/ink.svg'
import { isImageIcon } from '../icons.js'
export function brandLogo(site, requested) {
  const marks={jelly,folio,prism,ink}
  const choice=requested || site.logo || (isImageIcon(site.icon) ? site.icon : undefined)
  if(!choice) return jelly
  if(Object.hasOwn(marks,choice)) return marks[choice]
  return /^(?:[a-z][\w+.-]*:|\/\/)/i.test(choice)?choice:site.base+choice.replace(/^\//,'')
}
