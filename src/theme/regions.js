import {site} from 'virtual:mica-site'
import hooks from 'virtual:mica-region-hooks'
const cleanups=new WeakMap()
export const regionDirective={
  mounted(el,{value:name}){
    const cleanup=hooks[name]?.({el,site,name,options:site.regions[name] || {}})
    if(typeof cleanup==='function') cleanups.set(el,cleanup)
  },
  beforeUnmount(el){cleanups.get(el)?.();cleanups.delete(el)},
  getSSRProps(){return {}}
}
