import {codeBlock} from './code-block.js'
// Keep ordinary Markdown in markdown-it. Only translate documentation primitives.
export function articleBlocks(md, tokens, env, demos) {
  const render = list => md.renderer.render(list, md.options, env)
  const sections = []
  let body = sections
  function blocks(list, output) {
    for (let i = 0; i < list.length;) {
      const first = output.length
      const t = list[i]
      let end = i + 1
      if (t.nesting === 1) {
        while (end < list.length && !(list[end].level === t.level && list[end].nesting === -1)) end++
        end++
      }
      const inside = list.slice(i+1,end-1)
      const kind = t.type.match(/^container_(.+)_open$/)?.[1]
      const title = kind && (t.info.trim().slice(kind.length).trim() || md.options.container?.[kind+'Label'])
      if (kind === 'raw') {
        output.push({type:'raw',html:render(inside)})
      } else if (t.type==='alert_open') {
        const block={type:'container',kind:({note:'info',important:'important',tip:'tip',warning:'warning',caution:'danger'})[t.meta.type],title:t.meta.title,children:[]}
        blocks(inside,block.children)
        output.push(block)
      } else if (kind === 'gallery') {
        const images=inside.flatMap(token=>(token.children || []).filter(c=>c.type==='image').map(c=>({src:c.attrGet('src'),alt:c.content,title:c.attrGet('title')})))
        if (!images.length) throw Error('gallery 中需要至少一张 Markdown 图片')
        output.push({type:'gallery',title,items:images})
      } else if (kind === 'api' && inside[0]?.type === 'table_open') {
        const rows = []
        for (const cell of inside) {
          if (cell.type === 'tr_open') rows.push([])
          if (cell.type === 'inline') rows.at(-1).push(cell.children.map(c=>c.content).join(''))
        }
        output.push({type:'api',title:title || 'API',columns:rows.shift(),rows})
      } else if (kind === 'a11y' && inside[0]?.type === 'bullet_list_open') {
        output.push({type:'a11y',title,items:inside.filter(t=>t.type==='inline').map(t=>t.children.map(c=>c.content).join(''))})
      } else if (['demo','example','playground'].includes(kind) && inside[0]?.type === 'fence') {
        const {info,content} = inside[0]
        const language = info.trim()
        if (!['vue','html'].includes(language)) throw Error(kind+' 的首个代码围栏应为 vue 或 html')
        const demo = {type:kind,title,language,code:content.trimEnd()}
        if (language === 'vue') {
          demo.component = demos.length
          demos.push(content.includes('<template>') || /<script[\s>]/.test(content) ? content : '<template>'+content+'</template>')
        }
        output.push(demo)
        blocks(inside.slice(1),output)
      } else if (kind) {
        const block = {type:'container',kind,title,children:[]}
        blocks(inside,block.children)
        output.push(block)
      } else if (t.type==='bullet_list_open' || t.type==='ordered_list_open') {
        const ordered=t.type==='ordered_list_open'
        let group, number=Number(t.attrGet('start') || 1)
        for(let first=0;first<inside.length;) {
          const item=inside[first]
          let stop=first+1
          while(stop<inside.length && !(inside[stop].type==='list_item_close' && inside[stop].level===item.level)) stop++
          const parts=inside.slice(first+1,stop)
          const firstText=parts[1]?.type==='inline' && parts[1].children[0]
          const match=firstText?.type==='text' && /^\[([ xX])\]\s+/.exec(firstText.content)
          if(match) firstText.content=firstText.content.slice(match[0].length)
          if(!group || group.todo!==Boolean(match)) {
            group={type:'list',todo:Boolean(match),ordered,start:number,items:[]}
            output.push(group)
          }
          const body=[]
          if(parts.length===3 && parts[1]?.type==='inline'){
            body.push({type:'inline',html:md.renderer.renderInline(parts[1].children,md.options,env)})
          }else blocks(parts,body)
          group.items.push({label:parts.find(p=>p.type==='inline')?.content || '',done:!!match && match[1].toLowerCase()==='x',body})
          number++
          first=stop+1
        }
      } else if (t.type === 'fence') {
        output.push(t.info.trim()==='mermaid'?{type:'diagram',code:t.content.trimEnd()}:codeBlock(t,md.options))
      } else {
        if (t.type === 'table_open') t.attrSet('class','docs-table')
        const html = render(list.slice(i,end))
        output.push({type:'html',html,table:t.type === 'table_open'})
      }
      if(t.meta?.searchId && output[first]) output[first].anchor=t.meta.searchId
      i = end
    }
  }
  let start = 0
  for (let i=0;i<tokens.length;i++) {
    const t = tokens[i]
    if (t.type !== 'heading_open' || t.tag !== 'h2' || t.level !== 0) continue
    blocks(tokens.slice(start,i),body)
    const section = {type:'section',id:t.attrGet('id'),titleHtml:md.renderer.renderInline(tokens[i+1].children,md.options,env),title:env.headings.find(h=>h.id===t.attrGet('id')).title,children:[]}
    sections.push(section)
    body = section.children
    start = i+3
    if (tokens[start]?.type === 'paragraph_open') {
      section.lead = md.renderer.renderInline(tokens[start+1].children,md.options,env)
      start += 3
    }
  }
  blocks(tokens.slice(start),body)
  return sections
}
