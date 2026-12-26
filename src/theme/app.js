import { createSSRApp } from 'vue'
import { createRouter, createMemoryHistory, createWebHistory } from 'vue-router'
import { pages, site } from 'virtual:mica-site'
import {openGraph} from '../share-meta.js'
import Home from './Home.vue'
import Missing from './Missing.vue'
import App from './App.vue'
import {regionDirective} from './regions'
import { ripple } from './directives/ripple'
export function createSite(server) {
  const router = createRouter({
    history: server ? createMemoryHistory(site.base) : createWebHistory(site.base),
    routes:[{path:'/',alias:'/index.html',name:'site-home',...(site.specialPages.home===false?{redirect:'/introduction.html'}:{component:Home})},...pages.map(page=>({path:page.path,name:page.id,component:page.component,alias:page.path.endsWith('/index.html') ? page.path.slice(0,-'index.html'.length) : []})),{path:'/:missing(.*)*',name:'missing-page',component:Missing}]
  })
  if (!server) router.afterEach(to=>{
    let page = pages.find(p=>p.id===to.name)
    document.body.classList.toggle('docs-body',!!page)
    document.documentElement.classList.toggle('docs-html',!!page)
    let robots=document.querySelector('meta[name=robots]')
    if (to.name==='missing-page') {
      if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.appendChild(robots)}
      robots.content='noindex'
    } else robots?.remove()
    if (!page) {
      const home=to.name==='site-home'
      page={system:true,title:home?(site.home.title || site.title):'404',locale:site.fallbackLocale,description:home?(site.home.description || site.description || site.title):(site.regions['404']?.title || '页面未找到'),
        canonical:new URL(site.base+(home?'':'404.html'),site.origin).href,shareImage:new URL(site.base+'_mica/share.png',site.origin).href}
    }
    document.documentElement.lang = page.locale
    for (const [name,value] of Object.entries(openGraph(page,site))) document.querySelector('meta[property="'+name+'"]').content=value
    document.title = to.name==='site-home'?page.title:page.title+' · '+site.title
    document.querySelector('link[rel=canonical]').href = page.canonical
    document.querySelector('meta[name=description]').content = page.description
  })
  const app = createSSRApp(App).use(router).directive('ripple',ripple).directive('region',regionDirective)
  return {app,router}
}

