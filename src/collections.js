import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'

function choices(entries, fallback) {
  const list = entries ?? [fallback]
  const seen = new Set()
  if (!Array.isArray(list) || !list.length) throw Error('语言或版本配置需要至少一个目录')
  return list.map(({id,label,dir})=>{
    if (!/^[a-z0-9][a-z0-9.-]*$/i.test(id) || seen.has(id.toLowerCase())) throw Error('无效或重复的语言/版本标识 '+id)
    seen.add(id.toLowerCase())
    return {id,label:label || id,dir:dir ?? id}
  })
}

export function collections(c) {
  c.locales = choices(c.locales,{id:c.lang,dir:'.'})
  c.versions = choices(c.versions,{id:'current',label:c.version || '当前版',dir:'.'})
  if(c.defaultLocale==null || c.defaultLocale==='system') c.defaultLocale='auto'
  const fallback = c.defaultLocale === 'auto' ? c.fallbackLocale : c.defaultLocale
  c.fallbackLocale = fallback ?? c.locales[0].id
  c.defaultVersion ??= c.versions[0].id
  if (!c.locales.some(l=>l.id===c.fallbackLocale) || !c.versions.some(v=>v.id===c.defaultVersion)) throw Error('默认语言或版本需要对应已配置的目录')
  const scopes = [], roots = new Set()
  for (const v of c.versions) for (const l of c.locales) {
    const dir = path.resolve(c.srcDir,v.dir,l.dir)
    if (!(dir===c.srcDir || dir.startsWith(c.srcDir+path.sep)) || roots.has(dir.toLowerCase())) throw Error('重复或越界的文档目录 '+dir)
    roots.add(dir.toLowerCase())
    const prefix = [v.id!==c.defaultVersion && v.id,l.id!==c.fallbackLocale && l.id].filter(Boolean).join('/')
    scopes.push({locale:l.id,edition:v.id,dir,prefix:prefix ? prefix+'/' : ''})
  }
  return scopes
}

export function pageColor(color,key) {
  if (!color) return undefined
  if (color === 'random') {
    const palette = ['#4263eb','#7048e8','#087f5b','#c05c14','#a43b74','#16738b']
    const hash = [...key].reduce((n,c)=>(31*n+c.codePointAt(0))>>>0,0)
    return palette[hash%palette.length]
  }
  if (!/^(?:#[a-f\d]{3,4}|#[a-f\d]{6}|#[a-f\d]{8}|[a-z]+)$/i.test(color)) throw Error('无效的图标颜色 '+color)
  return color
}

export function updated(file,explicit) {
  let value = explicit
  let dir=path.dirname(file)
  while(!value && !fs.existsSync(path.join(dir,'.git')) && path.dirname(dir)!==dir) dir=path.dirname(dir)
  if (!value && fs.existsSync(path.join(dir,'.git'))) {
    try {value = execFileSync('git',['log','-1','--format=%cI','--',path.basename(file)],{cwd:path.dirname(file),encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()} catch {}
  }
  const date = new Date(value || fs.statSync(file).mtime)
  if (Number.isNaN(date.getTime())) throw Error('无效的 updatedAt 日期 '+value)
  return date.toISOString().slice(0,10)
}

export function contentUrl(href, env, c, asset=false) {
  if (!href || /^(?:[a-z][\w+.-]*:|\/\/|#|\?)/i.test(href)) return href
  let [,pathname,tail] = /^([^?#]*)(.*)$/.exec(href)
  const root = pathname.startsWith('/')
  if(!asset && !pathname.endsWith('/') && !path.posix.extname(pathname)) pathname += '.md'
  const isPage = !asset && /\.md$/i.test(pathname)
  if (!isPage && root) return c.base+pathname.slice(1)+tail
  const resolved = root ? pathname.slice(1) : path.posix.join(path.posix.dirname(env.file),pathname)
  const output = isPage && c.flatRoutes ? path.posix.basename(resolved) : resolved
  if (isPage && !env.scope.prefix && resolved.toLowerCase()==='index.md') return c.base+tail
  return c.base+env.scope.prefix+(isPage ? output.replace(/\.md$/i,'.html') : output)+tail
}
