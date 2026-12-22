import {parseFragment} from 'parse5'
import {external,localImage} from './links.js'
import {escape} from './markdown.js'

// Edit only link start tags, leaving Vue hydration markers and SVG markup intact.
export function outgoingLinks(html,site,images,base) {
  const changes = []
  function visit(node) {
    if (node.tagName==='a' && external(node.attrs.find(a=>a.name==='href')?.value,site)) {
      const attrs = new Map(node.attrs.map(a=>[a.name,a.value]))
      attrs.set('target','_blank')
      attrs.set('rel',[...new Set([...(attrs.get('rel') || '').split(/\s+/).filter(Boolean),'noopener','noreferrer'])].join(' '))
      const {startOffset,endOffset}=node.sourceCodeLocation.startTag
      changes.push([startOffset,endOffset,'<a '+[...attrs].map(([k,v])=>k+'="'+escape(v)+'"').join(' ')+'>'])
    }
    if (node.tagName==='img') {
      const src=node.attrs.find(a=>a.name==='src')
      const rewritten=localImage(src?.value,base,images)
      if (src && rewritten!==src.value) {
        const loc=node.sourceCodeLocation.attrs.src
        changes.push([loc.startOffset,loc.endOffset,'src="'+escape(rewritten)+'"'])
      }
    }
    for (const child of node.childNodes || []) visit(child)
  }
  visit(parseFragment(html,{sourceCodeLocationInfo:true}))
  for (const [start,end,replacement] of changes.reverse()) html=html.slice(0,start)+replacement+html.slice(end)
  return html
}

