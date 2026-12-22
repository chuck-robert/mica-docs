import './styles/mica-ui.css'
import './styles/app.css'
import './styles/docs.css'
import './styles/home.css'
import './styles/markdown.css'
import './styles/extensions.css'
import { createSite } from './app.js'
const {app,router} = createSite(false)
import {external,localImage} from '../links.js'
import {updatedBlocks} from './live-state.js'
import {site,pages} from 'virtual:mica-site'
router.isReady().then(()=>{
  app.mount('#app')
  window.addEventListener('mica:content',({detail})=>{
    Object.assign(site,detail.catalog.site)
    detail.catalog.pages.forEach((p,i)=>Object.assign(pages[i],p))
    for(const [i,blocks] of detail.blocks) updatedBlocks[i]=blocks
    const page=pages.find(p=>p.id===router.currentRoute.value.name)
    if(page) document.title=page.title+' · '+site.title
    else if(router.currentRoute.value.name==='site-home') {
      document.title=site.home.title || site.title
      document.querySelector('meta[name=description]').content=site.home.description || site.description || site.title
      document.querySelector('meta[property="og:title"]').content=document.title
      document.querySelector('meta[property="og:description"]').content=document.querySelector('meta[name=description]').content
    }
  })
  document.addEventListener('click',event=>{
    if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    const link=event.target.closest?.('a[href]')
    if(!link || link.closest('.md-raw,.vp-raw') || link.target || link.hasAttribute('download')) return
    const url=new URL(link.href,location.href)
    if(url.origin!==location.origin || !url.pathname.startsWith(site.base)) return
    const dest='/'+url.pathname.slice(site.base.length)+url.search+url.hash
    if(router.resolve(dest).name==='missing-page') return
    event.preventDefault()
    router.push(dest)
    if(dest===router.currentRoute.value.fullPath && url.hash) document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView()
  })
  function decorate(node) {
    if (!node.querySelectorAll) return
    const images=node.matches?.('img') ? [node] : node.querySelectorAll('img[src]')
    for (const img of images) {
      const src=img.getAttribute('src')
      const rewritten=localImage(src,location.href,site.imageMap)
      if (src!==rewritten) img.setAttribute('src',rewritten)
    }
    const links = node.matches?.('a[href]') ? [node] : node.querySelectorAll('a[href]')
    for (const link of links) if (external(link.getAttribute('href'),site.origin)) {
      link.target='_blank'
      link.relList.add('noopener','noreferrer')
    }
  }
  decorate(document)
  new MutationObserver(records=>{
    for (const record of records) {
      if (record.type==='attributes') decorate(record.target)
      else for (const node of record.addedNodes) decorate(node)
    }
  }).observe(document.querySelector('#app'),{childList:true,subtree:true,attributes:true,attributeFilter:['href','src']})
})
