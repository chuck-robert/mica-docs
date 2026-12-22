// Index emitted anchors, including paragraphs outside the page outline.
export function searchPassages(tokens, title) {
  let heading = title, headingId = '', anchor = '', count = 0
  const passages = []
  const ids = new Set(tokens.map(t=>t.attrGet('id')).filter(Boolean))
  function nextId() {
    let id
    do {id='mica-p-'+(++count)} while(ids.has(id))
    ids.add(id)
    return id
  }
  function add(text) {
    if (!text) return
    const last = passages.at(-1)
    if (last && last.id===anchor) last.text += ' '+text
    else passages.push({id:anchor,label:heading,text})
  }
  for (const [i,t] of tokens.entries()) {
    if (t.type==='heading_open') {
      heading = tokens[i+1].children.filter(c=>c.type!=='html_inline').map(c=>c.content).join('')
      headingId = t.attrGet('id')
      anchor = headingId
      continue
    }
    if (t.type==='paragraph_open' && t.level===0) {
      anchor = headingId
      // DocsSection renders its first paragraph in the description slot.
      if (!(tokens[i-1]?.type==='heading_close' && tokens[i-1].tag==='h2')) {
        anchor=nextId()
        t.attrSet('id',anchor)
      }
    } else if (t.level===0 && (t.nesting===1 || t.type==='fence')) {
      anchor=nextId()
      t.meta={...t.meta,searchId:anchor}
    }
    if (t.type==='inline') add(t.children.map(c=>c.content).join(''))
    if (t.type==='fence') add(t.content)
  }
  return passages
}
