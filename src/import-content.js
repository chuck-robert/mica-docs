import fs from 'node:fs'
import path from 'node:path'

function region(lines, name) {
  let start = -1, depth = 0
  const marker = /^\s*(?:\/\/|\/\*+|<!--|#|'|::|REM|%)?\s*#?(end\s*)?region\b\s*(.*?)\s*(?:\*\/|-->)?\s*$/i
  for (const [i,line] of lines.entries()) {
    const match = marker.exec(line)
    if (!match) continue
    if (start < 0) {
      if (!match[1] && match[2] === name) start = i
    } else if (!match[1]) depth++
    else if (depth) depth--
    else {
      const selected=lines.slice(start+1,i)
      const indent=Math.min(...selected.filter(s=>s.trim()).map(s=>s.match(/^\s*/)[0].length))
      return selected.map(s=>s.slice(indent))
    }
  }
  throw Error('找不到完整的代码区域 '+name)
}

export function expandImports(source, file, config, parents = []) {
  const resolve = name => name.startsWith('@/') ? path.resolve(config.srcDir,name.slice(2)) : path.resolve(path.dirname(file),name)
  if (parents.includes(file)) throw Error('Markdown 循环引用 '+[...parents,file].join(' → '))
  function linesOf(target) {
    config.watchFiles?.add(target)
    return fs.readFileSync(target,'utf8').replaceAll('\r\n','\n').split('\n')
  }
  let fence
  return source.split('\n').map(line=>{
    const delimiter=/^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
    if (fence) {
      if (delimiter && delimiter[1][0]===fence[0] && delimiter[1].length>=fence.length && !delimiter[2].trim()) fence=null
      return line
    }
    if (delimiter) { fence=delimiter[1];return line }
    const snippet=/^\s*<<<\s+([^#{\[]+?)(?:#([^\s{\[]+))?(?:\{([^}]+)\})?(?:\s+\[([^\]]+)\])?\s*$/.exec(line)
    if (snippet) {
      const target=resolve(snippet[1].trim())
      const lines=linesOf(target)
      const code=(snippet[2]?region(lines,snippet[2]):lines).join('\n').trimEnd()
      const [range,lang]=/^(?:([\d,-]+)\s*)?(.*)$/.exec(snippet[3] || '').slice(1)
      const mark='~'.repeat(Math.max(3,...Array.from(code.matchAll(/^\s*(~+)/gm),m=>m[1].length+1)))
      return mark+(lang || path.extname(target).slice(1))+(range?'{'+range+'}':'')+' ['+(snippet[4] || path.basename(target))+']\n'+code+'\n'+mark
    }
    return line.replace(/(`+)([^`]*?)\1|<!--\s*@include:\s*([^{}]+?)(?:\{(\d*),(\d*)\})?\s*-->/g,(literal,backticks,inline,name,start,end)=>{
      if(backticks) return literal
      const target=resolve(name.trim())
      config.watchFiles?.add(target)
      if(!fs.existsSync(target)) return ''
      return expandImports(linesOf(target).slice(start?Number(start)-1:0,end?Number(end):undefined).join('\n'),target,config,[...parents,file])
    })
  }).join('\n')
}
