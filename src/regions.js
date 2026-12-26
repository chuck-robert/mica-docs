import fs from 'node:fs'
import path from 'node:path'
import {readPage} from './markdown.js'
import {expandImports} from './import-content.js'

// Only top-level fences bearing the explicit lifecycle marker become executable.
export async function readRegions(config,md) {
  const regions={},scripts={}
  const scope=config.scopes.find(scope=>!scope.prefix)
  for(const name of ['home','header','footer','menu','404']){
    const file=path.join(config.srcDir,'.config',name+'.md')
    if(!fs.existsSync(file)) continue
    try {
      let {meta,body}=readPage(fs.readFileSync(file,'utf8'))
      const lines=body.split('\n')
      const list=[]
      md.block.parse(body,md,{},list)
      const hooks=new Map()
      for(const token of list){
        if(token.level!==0 || token.type!=='fence') continue
        const kind=/^(?:js|javascript)\s+mica:(config|mount)$/.exec(token.info.trim())?.[1]
        if(!kind) continue
        if(hooks.has(kind)) throw Error('只允许一个 mica:'+kind+' 钩子')
        hooks.set(kind,token.content)
        lines.fill('',token.map[0],token.map[1])
      }
      if(hooks.has('mount')) scripts[name]=hooks.get('mount')
      if(hooks.has('config')) {
        const url='data:text/javascript;base64,'+Buffer.from(hooks.get('config')).toString('base64')
        const configure=(await import(url)).default
        if(typeof configure!=='function') throw Error('mica:config 需要默认导出函数')
        const patch=await configure({name,file,srcDir:config.srcDir,title:config.title,base:config.base,options:{...meta},
          addWatchFile(value){config.watchFiles.add(path.resolve(path.dirname(file),value))}})
        if(patch!=null && (typeof patch!=='object' || Array.isArray(patch))) throw Error('mica:config 需要返回字段对象')
        meta={...meta,...patch}
      }
      const content=expandImports(lines.join('\n').trim(),file,config)
      const region={...meta}
      if(name==='home') region.body=content
      else region.html=content?md.render(content,{file:name+'.md',scope,headings:[],frontmatter:meta}):''
      if(name==='menu' && meta.items!==undefined) {
        if(!Array.isArray(meta.items)) throw Error('items 需要是菜单数组')
        config.menu=meta.items
      }
      if(name==='menu' && meta.mergeMenus!==undefined) config.mergeMenus=meta.mergeMenus
      regions[name]=region
    }catch(e){throw Error(file+' — '+e.message)}
  }
  config.regions=regions
  config.regionScripts=scripts
}
