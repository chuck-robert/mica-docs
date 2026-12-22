import { pageColor } from './collections.js'
import katex from 'katex'
import texmath from 'markdown-it-texmath'
import { full as emoji } from 'markdown-it-emoji'
import { iconSources } from './iconSources.js'

const icons = new Map(iconSources.map(icon => [icon.id, icon]))

export function media(md, config) {
  if (config.markdown?.math!==false) md.use(texmath, { engine: katex, delimiters: 'dollars', katexOptions: { throwOnError: true } })
  md.use(emoji)
  md.inline.ruler.before('text', 'mica-media', (state, silent) => {
    if (state.src[state.pos] !== ':') return false
    const match = /^:(icon|sticker)\[([\w-]+)\]/.exec(state.src.slice(state.pos))
    if (!match) return false
    const [, kind, name] = match
    const color = kind === 'icon' && /^\{color="([^"]+)"\}/.exec(state.src.slice(state.pos+match[0].length))
    if (!silent) {
      const token = state.push('html_inline', '', 0)
      if (kind === 'icon') {
        const icon = icons.get(name)
        if (!icon) throw Error('未知 Mica 图标 ' + name)
        const style = color ? ' style="color:'+pageColor(color[1],name)+'"' : ''
        token.content = '<svg'+style+' class="icon mica-icon" aria-hidden="true" viewBox="' + icon.viewBox + '"><use href="' + md.utils.escapeHtml(config.base) + '_mica/icons.svg#' + name + '"/></svg>'
      } else {
        const sticker = config.stickers?.[name]
        if (!sticker) throw Error('未知表情 ' + name)
        const src = sticker.startsWith('/') ? config.base + sticker.slice(1) : sticker
        token.content = '<img class="sticker" alt="' + name + '" src="' + md.utils.escapeHtml(config.imageUrl(src)) + '">'
      }
    }
    state.pos += match[0].length + (color ? color[0].length : 0)
    return true
  })
}

export const sprite = '<svg xmlns="http://www.w3.org/2000/svg">' + iconSources.map(icon => icon.symbol).join('\n') + '</svg>'

