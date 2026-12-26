import path from 'node:path'

export function pluginContext(config,file,scope) {
  return {
    file, scope, srcDir:config.srcDir,
    addWatchFile(value){config.watchFiles.add(path.resolve(path.dirname(file),value))}
  }
}

export async function preparePage(plugins,raw,context,readPage) {
  let source=raw
  for(const plugin of plugins){
    const value=await plugin.transform?.(source,context)
    if(value==null) continue
    if(typeof value!=='string') throw Error((plugin.name || 'plugin')+'.transform 必须返回字符串')
    source=value
  }
  const {meta,body}=readPage(source)
  for(const plugin of plugins){
    const patch=await plugin.frontmatter?.({...meta},context)
    if(patch==null) continue
    if(typeof patch!=='object' || Array.isArray(patch)) throw Error((plugin.name || 'plugin')+'.frontmatter 必须返回对象')
    Object.assign(meta,patch)
  }
  return {meta,body}
}
