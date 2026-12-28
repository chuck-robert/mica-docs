import {computed} from 'vue'
import {useRoute} from 'vue-router'
import {pages} from 'virtual:mica-site'

export const getDocsPage = id => pages.find(p=>p.id===id)
export function scopePages(locale,edition) {
  return pages.filter(p=>p.locale===locale && p.edition===edition)
}
export function counterpart(page,locale,edition) {
  const list = scopePages(locale,edition)
  return list.find(p=>p.key===page.key) || list.find(p=>p.home)
}
export function useLibrary() {
  const route = useRoute()
  const current = computed(()=>getDocsPage(route.name))
  const groups = computed(()=>{
    const list = scopePages(current.value.locale,current.value.edition)
    return [...new Set(list.map(p=>p.group))].map(label=>({
      label,landing:list.find(p=>p.group===label && p.category),
      items:list.filter(p=>p.group===label && !p.autoCategory)
    }))
  })
  const ordered = computed(()=>groups.value.flatMap(g=>g.items))
  const searches = computed(()=>ordered.value.flatMap(page=>[
    {id:page.id,kind:'page',label:page.title,group:page.group,description:page.description,keywords:page.title,icon:page.icon,color:page.color,path:page.path,hash:''},
    ...page.passages.map((s,i)=>({id:page.id+'#hit-'+i,kind:'section',label:s.label,group:page.title,description:s.text,keywords:s.text,icon:'i-type',color:page.color,path:page.path,hash:s.id}))
  ]))
  return {current,groups,ordered,searches}
}

