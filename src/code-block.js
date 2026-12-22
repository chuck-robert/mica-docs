import {bundledLanguages,codeToHtml} from 'shiki'
import {transformerMetaHighlight, transformerNotationHighlight, transformerNotationDiff, transformerNotationFocus, transformerNotationErrorLevel} from '@shikijs/transformers'

export function codeBlock(token,options) {
  const info=token.info.trim()
  const title=info.match(/\[([^\]]+)\]\s*$/)?.[1]
  const settings=info.replace(/\s*\[[^\]]+\]\s*$/,'')
  const language=settings.match(/^[^:{\s]+/)?.[0] || 'text'
  const numbering=settings.match(/:(no-)?line-numbers(?:=(\d+))?/)
  return {type:'code',language,title,meta:settings.match(/\{[\d,-]+\}/)?.[0] || '',
    numberFrom:(numbering?!numbering[1]:options.lineNumbers)?Number(numbering?.[2] || 1):null,code:token.content.trimEnd()}
}

export async function highlightBlocks(blocks,options={}) {
  for (const b of blocks) {
    if(b.children) await highlightBlocks(b.children,options)
    if(b.type==='list') for(const item of b.items) await highlightBlocks(item.body,options)
    if(b.type!=='code') continue
    const lang=options.languageAlias?.[b.language] || b.language.toLowerCase()
    b.title ||= options.languageLabel?.[b.language]
    const themes=typeof options.theme==='string'?{light:options.theme,dark:options.theme}:options.theme || {light:'one-light',dark:'dracula'}
    b.html=await codeToHtml(b.code,{lang:Object.hasOwn(bundledLanguages,lang)?lang:'text',
      themes,defaultColor:false,meta:{__raw:b.meta},
      transformers:[transformerMetaHighlight(),transformerNotationHighlight(),transformerNotationFocus(),transformerNotationDiff(),transformerNotationErrorLevel()]})
  }
}
