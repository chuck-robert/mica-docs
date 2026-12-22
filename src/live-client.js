const events=new EventSource(new URL('events',import.meta.url))
const badge=document.createElement('div')
badge.setAttribute('role','status')
badge.style.cssText='position:fixed;right:18px;bottom:18px;z-index:99999;padding:7px 14px;border-radius:9px;background:#252d47;color:white;font:13px system-ui;box-shadow:0 4px 22px #20284438;max-width:min(90vw,600px);white-space:pre-wrap'
badge.hidden=true
document.body.appendChild(badge)
let timer
function message(text,delay=0){
  clearTimeout(timer);badge.textContent=text;badge.hidden=false
  if(delay)timer=setTimeout(()=>badge.hidden=true,delay)
}
events.addEventListener('building',()=>message('Mica Docs · 正在更新'))
events.addEventListener('issue',e=>message('Mica Docs · '+JSON.parse(e.data)))
events.addEventListener('built',async e=>{
  const data=JSON.parse(e.data)
  if(data.reload){location.reload();return}
  try{
    const {default:catalog}=await import(data.catalog)
    const blocks=await Promise.all(data.blocks.map(async ([key,url])=>[key,(await import(url)).default]))
    window.dispatchEvent(new CustomEvent('mica:content',{detail:{catalog,blocks}}))
    message('Mica Docs · 已更新 · '+data.ms+' ms',1400)
  }catch{location.reload()}
})

