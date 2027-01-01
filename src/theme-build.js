import {Worker} from 'node:worker_threads'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build as bundle, normalizePath } from 'vite'
import vue from '@vitejs/plugin-vue'
import {outgoingLinks} from './html-links.js'
import {openGraph} from './share-meta.js'
import { isImageIcon } from './icons.js'
import { escape } from './markdown.js'

const theme = normalizePath(fileURLToPath(new URL('./theme/',import.meta.url))).replace(/\/$/,'')
let cachedBundle
function virtualPages(config,pages,demos,write) {
  const dataFiles=new Map(), imports={}, shapes=[]
  function data(id,value) {
    const source='export default '+JSON.stringify(value)+';\n'
    const name='_mica/data-'+createHash('sha256').update(source).digest('hex').slice(0,16)+'.js'
    if(!Object.values(imports).includes(config.base+name)) write(name,source)
    imports[id]=config.base+name
    dataFiles.set(id,source)
  }
  const modules = new Map()
  const pageId = index => theme+'/.generated/page-'+index+'.js'
  const demoId = index => theme+'/.generated/demo-'+index+'.vue'
  demos.forEach((source,i)=>modules.set(demoId(i),source))
  const {title,base,locales,versions,defaultLocale,fallbackLocale,defaultVersion,theme:themeMode='system',menu=[],pagination=true}=config
  const site = {title,base,logo:config.logo,icon:config.icon,specialPages:config.specialPages || {},sidebarBrand:config.sidebarBrand ?? {},mergeMenus:config.mergeMenus===true,readingProgress:config.readingProgress!==false,readingTime:config.readingTime!==false,imageMap:config.imageMap,description:config.description,version:config.version || '0.3.0',home:config.home || {},scopes:config.scopes.map(({prefix,locale,edition})=>({prefix,locale,edition})),origin:config.site,locales,versions,defaultLocale,fallbackLocale,defaultVersion,theme:themeMode,menu,pagination}
  site.regions=Object.fromEntries(Object.entries(config.regions).map(([name,{body,...options}])=>[name,options]))
  const hooks=Object.entries(config.regionScripts)
  hooks.forEach(([name,source])=>modules.set('virtual:mica-hook-'+name,source))
  modules.set('virtual:mica-region-hooks',hooks.map(([name],i)=>'import hook'+i+' from "virtual:mica-hook-'+name+'"').join('\n')+'\nexport default {'+hooks.map(([name],i)=>JSON.stringify(name)+':hook'+i).join(',')+'}')
  const catalog=[]
  const metadata = [...pages,{id:'__home_body__',blocks:config.homeBlocks || []}].map((p,i)=>{
    const isHome=i===pages.length
    const {blocks,...meta} = p
    const refs = new Set()
    function collect(items) {
      for (const b of items) {
        if (b.component !== undefined) refs.add(b.component)
        if (b.children) collect(b.children)
        if (b.type==='list') for(const item of b.items) collect(item.body)
      }
    }
    collect(blocks)
    shapes.push([p.id,[...refs]])
    if(!isHome) catalog.push(meta)
    data('mica:blocks-'+i,blocks)
    modules.set(isHome?'virtual:mica-home-body':pageId(i),`
      import {h} from 'vue'
      import DocsArticle from '@/components/docs/DocsArticle.vue'
      import {updatedBlocks} from '@/live-state.js'
      import {renderBlock} from '@/Blocks.js'
      ${[...refs].map(n=>'import Demo'+n+' from '+JSON.stringify(demoId(n))).join('\n')}
      const demos = {${[...refs].map(n=>n+':Demo'+n).join(',')}}
      import blocks from 'mica:blocks-${i}'
      const content=()=>(updatedBlocks[${i}] || blocks).map(b=>renderBlock(b,demos))
      export default {render(){return ${isHome?'content()':'h(DocsArticle,{slug:'+JSON.stringify(p.id)+'},{default:content})'}}}
    `)
    if(isHome) return null
    return '{...catalog.pages['+i+'],component:()=>import('+JSON.stringify(pageId(i))+')}'
  })
  data('mica:catalog',{site,pages:catalog})
  modules.set('virtual:mica-site',"import {shallowReactive} from 'vue';import catalog from 'mica:catalog';export const site=shallowReactive(catalog.site);export const pages=["+metadata.filter(Boolean).join(',')+'].map(p=>shallowReactive(p))')
  return {dataFiles,imports,key:JSON.stringify([config.base,shapes,demos,config.regionScripts]),plugin:{name:'mica-documents',enforce:'pre',resolveId(id){if(modules.has(id)) return id},load(id,options){if(options?.ssr && id==='virtual:mica-region-hooks') return 'export default {}';if(modules.has(id)) return modules.get(id)}}}
}

export async function renderSite(c,pages,demos,write) {
  const virtual=virtualPages(c,pages,demos,write)
  c.live={shape:createHash('sha256').update(virtual.key).digest('hex'),imports:virtual.imports}
  const options = () => ({
    root:theme,configFile:false,publicDir:false,logLevel:'error',base:c.base,
    plugins:[virtual.plugin,vue()],
    resolve:{alias:{'@':theme,'@stearsoft/mica-ui':theme+'/components/ui/index.js'}},
    css:{postcss:{plugins:[]}}
  })
  if(cachedBundle?.key!==virtual.key) {
    const client = await bundle({...options(),build:{write:false,cssCodeSplit:false,rollupOptions:{external:id=>virtual.dataFiles.has(id),input:theme+'/client.js',output:{entryFileNames:'_mica/client-[hash].js',chunkFileNames:'_mica/[name]-[hash].js',assetFileNames:'_mica/[name]-[hash][extname]'}}}})
    const outputs = client.output
    const server = await bundle({...options(),ssr:{noExternal:true},build:{ssr:theme+'/server.js',write:false,minify:false,rollupOptions:{
      external:id=>virtual.dataFiles.has(id) || ['vue','vue-router','vue/server-renderer'].includes(id) || id.startsWith('shiki/'),
      output:{inlineDynamicImports:true,paths:id=>virtual.dataFiles.has(id)?'./'+id.slice(5)+'.mjs':import.meta.resolve(id)}
    }}})
    cachedBundle={key:virtual.key,outputs,serverCode:server.output.find(o=>o.type==='chunk').code}
  }
  const {outputs,serverCode}=cachedBundle
  for(const item of outputs) write(item.fileName,item.type==='asset'?item.source:item.code)
  const script=outputs.find(item=>item.isEntry).fileName
  const styles=outputs.filter(item=>item.fileName.endsWith('.css')).map(item=>item.fileName)
  const importMap=JSON.stringify({imports:virtual.imports}).replaceAll('<','\\u003c')
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'mica-render-'))
  try {
    const file = path.join(dir,'server.mjs')
    fs.writeFileSync(file,serverCode)
    for(const [id,source] of virtual.dataFiles) fs.writeFileSync(path.join(dir,id.slice(5)+'.mjs'),source)
    const css = [...styles,'_mica/katex.min.css',...[c.stylesheet,c.themeCss].filter(Boolean)].map(s=>'<link rel="stylesheet" href="'+escape(c.base+s)+'">').join('\n')
    const accent = c.accent && c.accent.replace('#','')
    const rgb = accent && (accent.length===3?[...accent].map(x=>x+x).join(''):accent).match(/../g).map(s=>parseInt(s,16))
    const overrides = accent ? '<style>:root{--accent:#'+accent+';--accent-rgb:'+rgb.join(',')+'}</style>' : ''
    const systemPages = [
      {path:'/',dest:'index.html',title:c.home?.title || c.title,description:c.home?.description || c.description || c.title},
      {path:'/404.html',dest:'404.html',title:'404',description:c.regions['404']?.title || '页面未找到'}
    ].map(p=>({...p,locale:c.fallbackLocale,canonical:new URL(c.base+(p.path==='/'?'':p.dest),c.site).href,shareImage:new URL(c.base+'_mica/share.png',c.site).href,system:true}))
    const allPages=[...pages,...systemPages]
    // Each rebuild gets an isolated module graph that is released after rendering.
    const worker=new Worker(new URL('./render-worker.js',import.meta.url),{workerData:{module:pathToFileURL(file).href,routes:allPages.map(p=>p.path)},execArgv:[]})
    let rendered
    try { rendered=await new Promise((resolve,reject)=>{worker.once('message',resolve);worker.once('error',reject);worker.once('exit',code=>reject(Error('SSR worker exited '+code)))}) }
    finally {await worker.terminate()}
    for (const [i,page] of allPages.entries()) {
      if(page.path==='/' && c.specialPages?.home===false) {
        const href=escape(c.base+'introduction.html')
        write(page.dest,'<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url='+href+'"><link rel="canonical" href="'+escape(new URL(c.base+'introduction.html',c.site).href)+'"><a href="'+href+'">打开文档</a>')
        continue
      }
      const {html,teleports,bodyTeleports}=rendered[i]
      const faviconChoice=c.logo || (isImageIcon(c.icon) ? c.icon : undefined)
      const favicon=!faviconChoice || ['jelly','ink','prism','folio'].includes(faviconChoice)?c.base+'_mica/brand/'+(faviconChoice || 'jelly')+'.svg':/^(?:[a-z][\w+.-]*:|\/\/)/i.test(faviconChoice)?faviconChoice:c.base+faviconChoice.replace(/^\//,'')
      const og = Object.entries(openGraph(page,c)).map(([name,value])=>'<meta property="'+name+'" content="'+escape(value)+'">').join('\n')
      write(page.dest,`<!doctype html>
<html class="${page.system?'':'docs-html'}" lang="${escape(page.locale)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escape(page.path==='/'?page.title:page.title+' · '+c.title)}</title><meta name="description" content="${escape(page.description)}">
${page.dest==='404.html' ? '<meta name="robots" content="noindex">' : ''}${og}<link rel="icon" href="${escape(favicon)}"><link rel="alternate" type="application/rss+xml" title="RSS" href="${escape(c.base)}rss.xml"><link rel="canonical" href="${escape(page.canonical)}">${css}${overrides}<script type="importmap">${importMap}</script><script type="module" src="${escape(c.base+script)}"></script></head>
<body class="${page.system?'':'docs-body'}"><div id="app">${outgoingLinks(html,c.site,c.imageMap,page.canonical)}</div><div id="mica-overlays">${teleports}</div>${bodyTeleports}</body></html>`)
    }
  } finally { fs.rmSync(dir,{recursive:true,force:true}) }
}
