import {site} from 'virtual:mica-site'
const scripts=new Map()
export function loadVendor(file,globalName) {
  if (!scripts.has(file)) scripts.set(file,new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src=site.base+'_mica/'+file
    script.onload=()=>resolve(window[globalName])
    script.onerror=()=>{scripts.delete(file);script.remove();reject(Error('无法加载 '+file))}
    document.head.appendChild(script)
  }))
  return scripts.get(file)
}
