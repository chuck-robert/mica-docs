// Render a keyboard shortcut only inside prose, leaving code examples literal.
export default {
  name: 'reading-key',
  markdown(md) {
    md.inline.ruler.before('text', 'reading-key', (state, silent) => {
      const match = /^:key\[([^\]\n]+)\]/.exec(state.src.slice(state.pos))
      if (!match) return false
      if (!silent) {
        const token = state.push('reading_key', 'kbd', 0)
        token.content = match[1]
      }
      state.pos += match[0].length
      return true
    })
    md.renderer.rules.reading_key = (tokens, index) =>
      '<kbd>' + md.utils.escapeHtml(tokens[index].content) + '</kbd>'
  }
}
