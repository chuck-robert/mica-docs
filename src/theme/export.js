import {loadVendor} from './vendor.js'
import {toCanvas} from 'html-to-image'

function save(blob,name) {
  const href=URL.createObjectURL(blob)
  const a=document.createElement('a')
  a.href=href
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(href),60000)
}

export async function exportArticle(node,title,format) {
  await document.fonts.ready
  const bg=getComputedStyle(node.closest('.docs-card')).backgroundColor
  const canvas=await toCanvas(node,{
    backgroundColor:bg,pixelRatio:Math.min(2,window.devicePixelRatio || 1.5),
    preferredFontFormat:'woff2',
    filter:el=>!el.matches?.('[data-export-ignore],.docs-code-copy'),
    style:{margin:'0',boxSizing:'border-box'}
  })
  const name=title.replace(/[<>:"/\\|?*]/g,'-') || 'document'
  if (format==='png') {
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
    if (!blob) throw Error('PNG')
    save(blob,name+'.png')
    return
  }
  const {jsPDF}=await loadVendor('jspdf.umd.min.js','jspdf')
  const pdf=new jsPDF({unit:'mm',format:'a4',compress:true})
  pdf.setProperties({title})
  const width=190
  const sliceHeight=Math.floor(canvas.width*277/width)
  const slice=document.createElement('canvas')
  slice.width=canvas.width
  for (let y=0;y<canvas.height;y+=sliceHeight) {
    slice.height=Math.min(sliceHeight,canvas.height-y)
    slice.getContext('2d').drawImage(canvas,0,y,canvas.width,slice.height,0,0,canvas.width,slice.height)
    if (y) pdf.addPage()
    pdf.addImage(slice,'PNG',10,10,width,slice.height*width/canvas.width)
  }
  save(pdf.output('blob'),name+'.pdf')
}

