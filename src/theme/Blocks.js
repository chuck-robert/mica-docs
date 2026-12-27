import MicaCard from './components/ui/MicaCard.vue'
import MicaTabs from './components/ui/MicaTabs.vue'
import { h } from 'vue'
import MicaIcon from './components/ui/MicaIcon.vue'
import MicaCollapse from './components/ui/MicaCollapse.vue'
import DocsTagIndex from './components/docs/DocsTagIndex.vue'
import DocsGallery from './components/docs/DocsGallery.vue'
import DocsDiagram from './components/docs/DocsDiagram.vue'
import DocsList from './components/docs/DocsList.js'
import DocsSection from './components/docs/DocsSection.vue'
import DocsCode from './components/docs/DocsCode.vue'
import DocsExample from './components/docs/DocsExample.vue'
import DocsDemo from './components/docs/DocsDemo.vue'
import DocsApiTable from './components/docs/DocsApiTable.vue'
import DocsA11y from './components/docs/DocsA11y.vue'

export function renderBlock(block, demos) {
  const content = blockContent(block,demos)
  return block.anchor ? h('div',{id:block.anchor},[content]) : content
}

function blockContent(block,demos) {
  const children = () => block.children.map(b => renderBlock(b,demos))
  switch (block.type) {
    case 'raw': return h('div',{class:'md-raw vp-raw',innerHTML:block.html})
    case 'inline': return h('span',{innerHTML:block.html})
    case 'list': return h(DocsList,{block,renderItem:items=>items.map(child=>renderBlock(child,demos))})
    case 'section':
      return h(DocsSection,{id:block.id,title:block.title,titleHtml:block.titleHtml},{default:children,description:block.lead ? ()=>h('span',{innerHTML:block.lead}) : undefined})
    case 'diagram': return h(DocsDiagram,{code:block.code})
    case 'gallery': return h(DocsGallery,{items:block.items,title:block.title})
    case 'code':
      return h(DocsCode,{code:block.code,language:block.language,html:block.html,numberFrom:block.numberFrom,title:block.title})
    case 'api':
      return h(DocsApiTable,{title:block.title,columns:block.columns,rows:block.rows})
    case 'a11y':
      return h(DocsA11y,{lead:block.title,items:block.items})
    case 'playground':
    case 'demo':
    case 'example': {
      const preview = () => block.language === 'vue' ? h(demos[block.component]) : h('iframe',{class:'md-preview',sandbox:'allow-scripts',title:block.title || '代码预览',srcdoc:block.code})
      if (block.type === 'playground') return preview()
      const props = {code:block.code,language:block.language}
      return block.type === 'example' ? h(DocsExample,props,{default:preview}) : h(DocsDemo,null,{preview,code:()=>h(DocsCode,props)})
    }
    case 'container': {
      if(block.kind==='cards') return h('div',{class:'md-card-grid'},children())
      if(block.kind==='card') return h(MicaCard,{class:'md-feature-card'},{
        default:()=>[block.title && h('h3',block.title),...children()]
      })
      if(block.kind==='code-group') {
        const tabs=block.children.filter(child=>child.type==='code')
        return h(MicaTabs,{ariaLabel:'代码文件',items:tabs.map((child,i)=>({id:'code'+i,label:child.title || child.language}))},Object.fromEntries(tabs.map((child,i)=>['code'+i,()=>renderBlock(child,demos)])))
      }
      if(block.kind==='tag-index') return h(DocsTagIndex)
      if(block.kind==='details') return h(MicaCollapse,{items:[{id:'details',title:block.title || '展开详情'}]},{default:children})
      const defaults = {important:['重要','i-info'],info:['提示','i-info'],tip:['提示','i-check-circle'],warning:['注意','i-alert-triangle'],danger:['危险','i-x-circle'],details:['展开详情','i-info']}
      const [label,icon] = defaults[block.kind] || [block.kind,'i-info']
      return h('aside',{class:['md-note','md-note-'+block.kind]},[h('strong',[h(MicaIcon,{name:icon}),block.title || label]),...children()])
    }
    default:
      return h('div',{class:block.table?'docs-table-wrap':'md-prose',innerHTML:block.html})
  }
}
