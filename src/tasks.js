// A bare checklist line is a block only outside code and other literal blocks.
export function bareTasks(md) {
  const pattern=/^\[([ xX])\][ \t]+(.+)$/
  md.block.ruler.before('paragraph','mica-tasks',(state,start,end,silent)=>{
    const line=i=>state.src.slice(state.bMarks[i]+state.tShift[i],state.eMarks[i])
    if(state.sCount[start]-state.blkIndent>=4 || !pattern.test(line(start))) return false
    if(silent) return true
    const open=state.push('bullet_list_open','ul',1)
    let i=start
    for(;i<end && state.sCount[i]===state.sCount[start] && pattern.test(line(i));i++) {
      state.push('list_item_open','li',1)
      state.push('paragraph_open','p',1).hidden=true
      const token=state.push('inline','',0)
      token.content=line(i).replace(/\\\s*$/,'').trimEnd()
      token.children=[]
      state.push('paragraph_close','p',-1).hidden=true
      state.push('list_item_close','li',-1)
    }
    state.push('bullet_list_close','ul',-1)
    open.map=[start,i]
    state.line=i
    return true
  },{alt:['paragraph','reference','blockquote']})
}

