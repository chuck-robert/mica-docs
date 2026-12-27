import {bareTasks} from './tasks.js'
import {external} from './links.js'
import { contentUrl } from './collections.js'
import { media } from './media.js'
import {anchor,linkInsideHeader} from '@mdit/plugin-anchor'
import alerts from 'markdown-it-github-alerts'
import MarkdownIt from 'markdown-it'
import container from 'markdown-it-container'
import { parse } from 'yaml'

export const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c])

export function readPage(raw) {
  const source = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(source)
  return { meta: match ? parse(match[1]) ?? {} : {}, body: source.slice(match?.[0].length ?? 0) }
}

export function markdown(config) {
  const md = new MarkdownIt({ html:true, linkify: true, ...config.markdown })
  md.use(alerts,{titles:{note:'注意',tip:'提示',important:'重要',warning:'警告',caution:'小心'}})
  media(md, config)
  md.use(bareTasks)
  for (const name of ['cards','card','raw','code-group','important','tag-index','gallery','demo','example','playground','api','a11y','tip','info','danger','warning','details']) md.use(container,name)
  md.core.ruler.push('mica-page', state => {
    const ids = new Set()
    for (const [i, token] of state.tokens.entries()) {
      if (token.type === 'heading_open') {
        const inline = state.tokens[i+1]
        const suffix = inline.content.match(/\s+\{#([^\s{}]+)\}$/)
        if (suffix && inline.children.at(-1)?.type === 'text') inline.children.at(-1).content = inline.children.at(-1).content.replace(suffix[0],'')
        const title = config.markdown?.anchor?.getTokensText?.(inline.children) ?? inline.children.filter(t => ['text','code_inline','image','emoji'].includes(t.type)).map(t => t.content).join('')
        const stem = suffix?.[1] || config.markdown?.anchor?.slugifyWithState?.(title,state) || config.markdown?.anchor?.slugify?.(title) || title.toLowerCase().replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g,'') || 'section'
        let id = stem
        for (let n = config.markdown?.anchor?.uniqueSlugStartIndex ?? 2; ids.has(id); n++) id = stem + '-' + n
        ids.add(id)
        token.attrSet('id', id)
        state.env.headings.push({ level: Number(token.tag.slice(1)), title, id })
      }
      for (const child of token.children || []) {
        if (child.type === 'image' && config.markdown?.image?.lazyLoad) child.attrSet('loading','lazy')
        if (child.type === 'image') child.attrSet('src', config.imageUrl(contentUrl(child.attrGet('src'),state.env,config,true)))
        if (child.type !== 'link_open') continue
        const href = child.attrGet('href')
        if (external(href,config.site)) {child.attrSet('target','_blank');child.attrSet('rel','noopener noreferrer')}
        if (!/^(?:[a-z][\w+.-]*:|\/\/)/i.test(href)) {
          child.attrSet('href', contentUrl(href,state.env,config))
        }
      }
    }
  })
  md.use(anchor,{level:2,permalink:linkInsideHeader({class:'md-heading-link',renderAttrs:slug=>({'aria-label':'永久链接 '+slug})}),...config.markdown?.anchor})
  md.core.ruler.push('mica-inline-toc',state=>{
    for(const token of state.tokens) {
      if(token.type!=='inline' || token.content.trim().toLowerCase()!=='[[toc]]') continue
      const levels=[config.markdown?.toc?.level ?? [2,3]].flat()
      const links=state.env.headings.filter(h=>levels.includes(h.level)).map(h=>'<a class="toc-level-'+h.level+'" href="#'+escape(h.id)+'">'+escape(h.title)+'</a>')
      const child=new state.Token('html_inline','',0)
      child.content='<span class="md-inline-toc">'+links.join('')+'</span>'
      token.children=[child]
    }
  })
  config.markdown?.config?.(md)
  config.extendMarkdown?.(md)
  for(const plugin of config.plugins || []) plugin.markdown?.(md,config)
  return md
}
