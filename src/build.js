import fs from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import { escape, markdown, readPage } from './markdown.js'
import { renderSite } from './theme-build.js'
import { articleBlocks } from './blocks.js'
import { collections, contentUrl, updated, pageColor } from './collections.js'
import sharp from 'sharp'
import {imagePipeline} from './images.js'
import {searchPassages} from './search.js'
import {feed} from './publish.js'
import {preparePage,pluginContext} from './plugins.js'
import {readRegions} from './regions.js'
import {expandImports} from './import-content.js'
import {highlightBlocks} from './code-block.js'
import { sprite } from './media.js'
import { iconSources } from './iconSources.js'
import { isBuiltInIcon, isImageIcon } from './icons.js'

const require = createRequire(import.meta.url)
export const shipped = name => fileURLToPath(new URL(name, import.meta.url))
const exists = fs.existsSync
const read = file => fs.readFileSync(file, 'utf8')
const within = (dir, file) => file === dir || file.startsWith(dir + path.sep)
const overlap = (a,b) => within(a,b) || within(b,a)
const iconIds = new Set(iconSources.map(icon => icon.id))
const validIcon = value => typeof value === 'string' && (isBuiltInIcon(value) ? iconIds.has(value) : isImageIcon(value))

export async function settings(root, outputDir, configFile) {
  const file = configFile ? path.resolve(root, configFile) : path.join(root, 'mica.config.mjs')
  if (configFile && !exists(file)) throw Error('找不到配置文件 '+file)
  const custom = exists(file) ? (await import(pathToFileURL(file).href + '?v=' + fs.statSync(file).mtimeMs)).default : {}
  const config = { title: 'Mica Docs', lang: 'zh-CN', site: 'http://localhost:4173', base: '/', srcDir: 'docs', outDir: 'dist', publicDir: 'public', accent: null, tocDepth: 3, ...custom }
  if (!/^\/(?!\/)(?:[\w.-]+\/)*$/.test(config.base) || config.base.split('/').some(x => ['.','..'].includes(x))) throw Error('base 应为 / 或 /子目录/（英文路径）')
  if (!/^https?:$/.test(new URL(config.site).protocol)) throw Error('site 需要 HTTP(S) 网址')
  if (config.accent && !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(config.accent)) throw Error('accent 需要十六进制颜色')
  if (config.icon !== undefined && !validIcon(config.icon)) throw Error('icon 需要是内置图标名称或图片路径：'+config.icon)
  if(outputDir) config.outDir=outputDir
  for (const key of ['srcDir','outDir','publicDir']) config[key] = path.resolve(root, config[key])
  if (within(config.outDir, root) || overlap(config.srcDir, config.outDir) || overlap(config.publicDir, config.outDir)) throw Error('输出目录与输入目录重叠')
  if (config.theme && !['system','light','dark'].includes(config.theme)) throw Error('theme 应为 system、light 或 dark')
  config.watchFiles=new Set()
  config.themeDir=config.themeDir && path.resolve(root,config.themeDir)
  if(config.themeDir) {
    if(overlap(config.themeDir,config.outDir) || overlap(config.themeDir,config.srcDir)) throw Error('themeDir 需要独立于文档目录与输出目录')
    config.watchFiles.add(config.themeDir)
  }
  const pluginDir=path.join(config.srcDir,'.plugins')
  const discovered=exists(pluginDir)?fs.readdirSync(pluginDir,{withFileTypes:true}).filter(f=>f.isFile() && !f.name.startsWith('.') && /\.m?js$/.test(f.name)).map(f=>path.join(pluginDir,f.name)).sort():[]
  const entries=(config.plugins || []).map(entry=>typeof entry==='string'?path.resolve(root,entry):entry)
  const pluginEntries=[...new Set([...entries,...discovered])]
  config.plugins=await Promise.all(pluginEntries.map(async entry=>{
    if(typeof entry!=='string') return entry
    const file=path.resolve(root,entry)
    config.watchFiles.add(file)
    return (await import(pathToFileURL(file).href+'?t='+fs.statSync(file).mtimeMs)).default
  }))
  config.plugins.forEach((plugin,index)=>{
    if(!plugin || typeof plugin!=='object' || Array.isArray(plugin)) throw Error('插件需要默认导出对象：'+String(pluginEntries[index]))
    for(const hook of ['transform','frontmatter','markdown']) {
      if(plugin[hook]!==undefined && typeof plugin[hook]!=='function') throw Error((plugin.name || 'plugin')+'.'+hook+' 需要是函数')
    }
  })
  config.scopes = collections(config)
  return config
}

function* files(dir, prefix = '', excluded = new Set(), hideSystem=false) {
  for (const item of fs.readdirSync(dir, {withFileTypes: true})) {
    if(hideSystem && item.name.startsWith('.')) continue
    const name = prefix + item.name
    if (item.isDirectory() && !excluded.has(path.join(dir,item.name))) yield* files(path.join(dir,item.name), name + '/', excluded, hideSystem)
    if (item.isFile()) yield name
  }
}

async function moveDirectory(from,to) {
  for (let attempt=0;;attempt++) {
    try {return await fs.promises.rename(from,to)}
    catch (error) {
      if (attempt>=5 || !['EBUSY','EPERM'].includes(error.code)) throw error
      await new Promise(resolve=>setTimeout(resolve,80*(attempt+1)))
    }
  }
}

// Windows may allow replacing files while Explorer or another process holds the directory open.
async function publishIntoDirectory(stage,out,backup) {
  fs.mkdirSync(backup)
  const previous=new Set(files(out)), changed=[]
  const entries=[...files(stage)].sort((a,b)=>Number(a.endsWith('.html'))-Number(b.endsWith('.html')))
  try {
    for(const name of entries) {
      const dest=path.join(out,name), saved=path.join(backup,name)
      fs.mkdirSync(path.dirname(dest),{recursive:true})
      const existed=previous.delete(name)
      if(existed){
        const nextFile=path.join(stage,name)
        if(fs.statSync(dest).size===fs.statSync(nextFile).size && fs.readFileSync(dest).equals(fs.readFileSync(nextFile))) continue
        fs.mkdirSync(path.dirname(saved),{recursive:true})
        fs.copyFileSync(dest,saved)
      }
      await moveDirectory(path.join(stage,name),dest)
      changed.push({dest,saved:existed?saved:null})
    }
    for(const name of previous) {
      const dest=path.join(out,name),saved=path.join(backup,name)
      fs.mkdirSync(path.dirname(saved),{recursive:true})
      await moveDirectory(dest,saved)
      changed.push({dest,saved})
    }
  } catch(error) {
    for(const {dest,saved} of changed.reverse()) {
      if(saved) await moveDirectory(saved,dest)
      else fs.rmSync(dest,{force:true})
    }
    fs.rmSync(backup,{recursive:true,force:true})
    throw error
  }
}

export async function build(root, outputDir, configFile) {
  const c = await settings(root, outputDir, configFile)
  const pages = [], assets = [], demos = []
  const roots = new Set(c.scopes.map(s=>s.dir))
  const documents = new Map(), sources=new Map()
  for(const scope of c.scopes) roots.add(path.join(scope.dir,'_pages'))
  for (const scope of c.scopes) {
    const inputs = []
    for (const file of files(scope.dir,'',roots,true)) {
      if (/\.md$/i.test(file)) inputs.push(file)
      else assets.push([scope.prefix+file,path.join(scope.dir,file)])
    }
    if(!inputs.includes('index.md')) throw Error('请创建 '+path.join(scope.dir,'index.md'))
    const specials=new Map()
    for(const dir of [c.themeDir && path.join(c.themeDir,'pages',scope.prefix),path.join(scope.dir,'_pages'),path.join(scope.dir,'.pages')].filter(Boolean)) {
      if(!exists(dir)) continue
      for(const entry of fs.readdirSync(dir,{withFileTypes:true})) {
        const file=entry.name
        if(!entry.isFile() || file.startsWith('.') || !file.endsWith('.md')) continue
        const key=file.slice(0,-3)
        if(['index','404','tags','home'].includes(key)) throw Error('特殊页面名称已被占用 '+key)
        if(c.specialPages?.[key]!==false) specials.set(file,path.join(dir,file))
      }
    }
    documents.set(scope,[...inputs.map(file=>({file,full:path.join(scope.dir,file)})),...Array.from(specials,([file,full])=>({file,full,special:true}))])
  }
  if (exists(c.publicDir)) for (const file of files(c.publicDir)) if (!/\.md$/i.test(file)) assets.push([file,path.join(c.publicDir,file)])
  const images = imagePipeline(c,assets)
  c.imageUrl = images.url
  const md = markdown(c)
  await readRegions(c,md)
  const destinations = new Map()
  for (const scope of c.scopes) {
    const separateIntro=!scope.prefix && documents.get(scope).some(entry=>entry.file==='introduction.md' && !entry.special)
    for (const {file,full,special=false} of documents.get(scope)) {
      try {
        const raw=read(full)
        const {meta,body:original}=await preparePage(c.plugins,raw,pluginContext(c,full,scope),readPage)
        const body=expandImports(original,full,c)
        const env = { headings: [],file,scope,frontmatter:meta }
        const tokens = md.parse(body, env)
        const hasTitle = tokens[0]?.tag === 'h1'
        const title = meta.title || (hasTitle && env.headings[0].title) || path.parse(file).name
        const dest = file==='index.md' && !scope.prefix ? 'introduction.html' : scope.prefix + (c.flatRoutes ? path.posix.basename(file) : file).replace(/\.md$/i,'.html')
        if (['404.html','index.html'].includes(dest.toLowerCase())) throw Error('路径由站点首页或 404 页面占用：'+file)
        const landing=file==='index.md' && !scope.prefix
        const onlyLanding=landing && separateIntro
        if (!onlyLanding && destinations.has(dest.toLowerCase())) throw Error('重复输出 '+dest+'：'+destinations.get(dest.toLowerCase())+' 和 '+full)
        if(!onlyLanding) destinations.set(dest.toLowerCase(),full)
        const showSource=!special && !landing && meta.showSource===true
        if(showSource) sources.set(dest,raw)
        const route = dest.split('/').map(encodeURIComponent).join('/')
        const article = hasTitle ? tokens.slice(3) : tokens
        const passages = searchPassages(article,title)
        const blocks = articleBlocks(md,article,env,demos)
        await highlightBlocks(blocks,c.markdown)
        if(landing) {
          c.home={...c.home,title:meta.title || (hasTitle && title) || c.home?.title || c.title,
            description:meta.description ?? c.home?.description,command:meta.command ?? c.home?.command}
          const {body:homeBody,...overrides}=c.regions.home || {}
          Object.assign(c.home,overrides)
          const homeEnv={...env,headings:[],frontmatter:c.home}
          c.homeBlocks=homeBody?articleBlocks(md,md.parse(homeBody,homeEnv),homeEnv,demos):blocks
          if(homeBody) await highlightBlocks(c.homeBlocks,c.markdown)
        }
        if(onlyLanding) continue
        const cover = images.url(contentUrl(meta.cover,env,c,true))
        const sharing = images.url(contentUrl(meta.ogImage || c.ogImage,env,c,true)) || cover || c.base+'_mica/share.png'
        const sections = env.headings.filter(h=>h.level>=2 && h.level<=c.tocDepth).map(h=>({id:h.id,label:h.title}))
        const icon = meta.icon || c.icon || 'i-layers'
        if (!validIcon(icon)) throw Error('未知 Mica 图标 '+icon)
        pages.push({
          minutes:Math.max(1,Math.ceil(((body.match(/\p{Script=Han}/gu)||[]).length+(body.replace(/\p{Script=Han}/gu,' ').match(/[\p{L}\p{N}_]+/gu)||[]).length)/250)),
          special,showSource,headingId:hasTitle?env.headings[0].id:null,id:dest, path:'/'+route, dest, route, title, blocks, sections,
          tags:[...new Set([meta.tags ?? meta.tag ?? []].flat().map(String).map(t=>t.trim()).filter(Boolean))],
          locale:scope.locale,edition:scope.edition,key:meta.key ?? (separateIntro && file==='introduction.md'?'index.md':file),home:file===(separateIntro?'introduction.md':'index.md'),category:meta.type==='category',
          color:pageColor(meta.iconColor ?? c.iconColor,meta.key ?? file),updatedAt:updated(full,meta.updatedAt),
          cover,shareImage:new URL(sharing,c.site).href,passages,coverAlt:meta.coverAlt || '',
          icon, version:scope.edition===c.defaultVersion ? c.version || '' : scope.edition.replace(/^v/i,''), status:meta.status, statusVariant:meta.statusVariant,
          description:meta.description || '',group:meta.group ?? (special?'特殊页面':''),order:Number(meta.order ?? 100),
          canonical:new URL(c.base+route,c.site).href
        })
      } catch(error) { throw Error(file + ' — ' + error.message) }
    }
    const list = pages.filter(p=>p.edition===scope.edition && p.locale===scope.locale)
    if (!list.some(p=>p.home)) throw Error('请创建 ' + scope.dir + '/index.md')
    const home=list.find(p=>p.home)
    const tags=[...new Set(list.flatMap(p=>p.tags))]
    if(tags.length && c.specialPages?.tags!==false) {
      const dest=scope.prefix+'tags.html'
      if(destinations.has(dest.toLowerCase())) throw Error('标签页路径冲突 '+dest)
      pages.push({...home,home:false,category:false,special:true,headingId:null,tagIndex:true,tags:[],key:'__tags__',id:dest,dest,route:dest,path:'/'+dest,group:'',icon:'i-grid',title:scope.locale.startsWith('en')?'Tags':'标签',order:Number.MAX_SAFE_INTEGER,description:'',cover:'',sections:tags.map(tag=>({id:'tag-'+tag,label:tag})),blocks:[{type:'container',kind:'tag-index'}],passages:[],canonical:new URL(c.base+dest,c.site).href})
    }
    const keys = new Set(), categories = new Set()
    for (const p of list) {
      if (keys.has(p.key)) throw Error('重复页面 key：'+p.key+' ('+scope.dir+')')
      keys.add(p.key)
      if (p.category && (!p.group || categories.has(p.group))) throw Error('分类首页缺少分组或重复：'+p.dest)
      if (p.category) categories.add(p.group)
    }
    for(const group of new Set(list.map(p=>p.group).filter(Boolean))) {
      if(categories.has(group)) continue
      const hash=createHash('sha256').update(group).digest('hex').slice(0,12)
      const dest=scope.prefix+'categories/'+hash+'.html'
      if(destinations.has(dest.toLowerCase())) throw Error('分类列表路径冲突 '+dest)
      destinations.set(dest.toLowerCase(),group)
      pages.push({
        id:dest,dest,route:dest,path:'/'+dest,key:'__category__/'+group,
        locale:scope.locale,edition:scope.edition,group,title:group,
        category:true,autoCategory:true,special:true,home:false,icon:'i-grid',
        description:'',tags:[],sections:[],blocks:[],passages:[],order:Number.MAX_SAFE_INTEGER,
        canonical:new URL(c.base+dest,c.site).href,shareImage:new URL(c.base+'_mica/share.png',c.site).href
      })
    }
  }
  pages.sort((a,b) => a.order-b.order || a.route.localeCompare(b.route))
  const out = c.outDir
  const marker = '.mica-output'
  if (exists(out) && fs.readdirSync(out).length && !exists(path.join(out,marker))) throw Error('输出目录已有其他文件，请选择空目录')
  fs.mkdirSync(path.dirname(out),{recursive:true})
  const stage = fs.mkdtempSync(out + '.build-')
  const used = new Set()
  const target = name => {
    if (used.has(name.toLowerCase())) throw Error('重复输出路径 ' + name)
    used.add(name.toLowerCase())
    const dest = path.join(stage,name)
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    return dest
  }
  try {
    const write = (file,data) => fs.writeFileSync(target(file),data)
    write(marker,'mica-docs\n')
    for(const [dest,raw] of sources) write('_mica/source/'+dest+'.txt',raw)
    c.imageMap=images.manifest()
    if(c.themeDir) {
      const stylesheet=path.join(c.themeDir,'style.css')
      if(exists(stylesheet)) {
        write('_mica/theme/style.css',read(stylesheet))
        c.themeCss='_mica/theme/style.css'
      }
      const assetsDir=path.join(c.themeDir,'assets')
      if(exists(assetsDir)) for(const name of files(assetsDir)) assets.push(['_mica/theme/assets/'+name,path.join(assetsDir,name)])
    }
    await renderSite(c,pages,demos,write)
    write('rss.xml',feed(c,pages.filter(p=>!p.special)))
    await images.emit(write)
    const artwork = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#eff1fc"/><rect x="80" y="236" width="12" height="140" rx="6" fill="#4263eb"/><text x="135" y="340" font-family="sans-serif" font-size="68" fill="#272f55">' + escape(c.title) + '</text></svg>'
    write('_mica/share.png',await sharp(Buffer.from(artwork)).png().toBuffer())
    write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[{canonical:new URL(c.base,c.site).href},...pages].map(p => '<url><loc>'+escape(p.canonical)+'</loc></url>').join('\n')+'</urlset>\n')
    write('_mica/icons.svg',sprite)
    for(const name of ['jelly','folio','ink','prism']) write('_mica/brand/'+name+'.svg',read(shipped(name==='folio'?'./theme/logo.svg':'./theme/brand/'+name+'.svg')))
    for (const [pkg,name] of [['mermaid','mermaid.min.js'],['jspdf','jspdf.umd.min.js']]) {
      assets.push(['_mica/'+name,path.join(path.dirname(require.resolve(pkg)),name)])
    }
    const katexDir = path.dirname(require.resolve('katex/dist/katex.min.css'))
    for (const file of ['katex.min.css', ...[...files(path.join(katexDir,'fonts'))].map(f=>'fonts/'+f)]) assets.push(['_mica/'+file,path.join(katexDir,file)])
    for (const [file,src] of assets) if(images.keep(file)) fs.copyFileSync(src,target(file))
    for (const name of ['robots.txt','llms.txt']) if (!used.has(name)) write(name,'')
    const backup = stage + '.previous'
    let published=false
    if (exists(out)) {
      try {await moveDirectory(out,backup)}
      catch(error) {
        if(!['EBUSY','EPERM'].includes(error.code)) throw error
        await publishIntoDirectory(stage,out,backup)
        published=true
      }
    }
    if(!published) {
      try {await moveDirectory(stage,out)}
      catch(error) {if(exists(backup))await moveDirectory(backup,out);throw error}
    }
    if (exists(backup)) fs.rmSync(backup,{recursive:true,force:true,maxRetries:4,retryDelay:100})
  } finally { fs.rmSync(stage,{recursive:true,force:true}) }
  return { config:c, count:pages.length }
}
