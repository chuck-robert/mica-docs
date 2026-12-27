#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import os from 'node:os'
import { watch } from 'chokidar'
import { build, settings, shipped } from '../src/build.js'

const color=(n,s)=>(process.stdout.isTTY || process.env.FORCE_COLOR) && !('NO_COLOR' in process.env)?'\x1b['+n+'m'+s+'\x1b[0m':s
const heading=color('1;36','◈ Mica Docs')
async function compile(root, outputDir) {
  const start = performance.now()
  const result = await build(root, outputDir)
  console.log(heading+'  '+color('32','✓ 构建完成')+'  '+result.count+' 页  ·  '+((performance.now()-start)/1000).toFixed(2)+' s\n  输出  '+result.config.outDir)
  return result
}

async function main() {
  const [command = 'help', ...args] = process.argv.slice(2)
  const root = process.cwd()
  if (command === 'init') {
    const dest = path.resolve(root,args[0] || '.')
    if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw Error('请指定空目录')
    fs.cpSync(shipped('../starter'),dest,{recursive:true})
    console.log(color('32','✓ 已创建文档项目 ') + dest)
    return
  }
  if (command === 'build') {
    await compile(root)
    return
  }
  if (!['dev','preview'].includes(command)) {
    console.log(heading+'\n  '+color('36','❯')+' mica-docs init [目录] | dev [--port 5173] | build | preview [--port 4173]')
    if (!['help','--help','-h'].includes(command)) process.exitCode = 1
    return
  }
  // A running dev server owns its module graph. Production builds and other
  // sessions must never replace the files behind its import map.
  const previewRoot = command === 'dev' ? fs.mkdtempSync(path.join(os.tmpdir(),'mica-dev-')) : null
  if(previewRoot) {
    process.once('exit',()=>fs.rmSync(previewRoot,{recursive:true,force:true,maxRetries:3}))
    process.once('SIGINT',()=>process.exit(130))
    process.once('SIGTERM',()=>process.exit(143))
  }
  const first = previewRoot && path.join(previewRoot,'a')
  let c = previewRoot ? (await compile(root,first)).config : await settings(root)
  if (!fs.existsSync(path.join(c.outDir,'index.html'))) throw Error('请先运行 mica-docs build')
  const port = args.includes('--port') ? Number(args[args.indexOf('--port')+1]) : command === 'dev' ? 5173 : 4173
  const types = {html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',json:'application/json',xml:'application/xml',txt:'text/plain; charset=utf-8',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',woff2:'font/woff2'}
  if (!Number.isInteger(port) || port<1 || port>65535) throw Error('--port 需要 1 至 65535 的整数')
  const clients=new Set()
  const broadcast=(event,data)=>{for(const res of clients) res.write('event: '+event+'\ndata: '+JSON.stringify(data)+'\n\n')}
  const server = http.createServer((req,res) => {
    try {
      const url = new URL(req.url,'http://localhost')
      const pathname = decodeURIComponent(url.pathname)
      res.setHeader('Cache-Control','no-store')
      if(command==='dev' && pathname===c.base+'_mica/events'){
        res.writeHead(200,{'Content-Type':'text/event-stream','Connection':'keep-alive'});res.write(': connected\n\n')
        clients.add(res);res.on('close',()=>clients.delete(res));return
      }
      if(command==='dev' && pathname.startsWith(c.base+'_mica/live-data/')){
        const key='mica:'+pathname.slice((c.base+'_mica/live-data/').length).replace(/\.js$/,'')
        const url=c.live.imports[key]
        if(!url) throw Error()
        res.setHeader('Content-Type','application/javascript')
        res.end(fs.readFileSync(path.join(c.outDir,url.slice(c.base.length))));return
      }
      if(command==='dev' && pathname===c.base+'_mica/live.js'){
        res.setHeader('Content-Type','text/javascript');res.end(fs.readFileSync(shipped('./live-client.js')));return
      }
      if (c.base!=='/' && (pathname==='/' || pathname===c.base.slice(0,-1))) {
        res.writeHead(302,{Location:c.base+url.search}).end(); return
      }
      if (!pathname.startsWith(c.base)) throw Error()
      const file = path.resolve(c.outDir, pathname.slice(c.base.length) + (pathname.endsWith('/') ? 'index.html' : ''))
      if (!file.startsWith(c.outDir+path.sep) || !fs.statSync(file).isFile()) throw Error()
      res.setHeader('Content-Type',types[path.extname(file).slice(1)] || 'application/octet-stream')
      if(command==='dev' && file.endsWith('.html')){
        const map=Object.fromEntries(Object.keys(c.live.imports).map(k=>[k,c.base+'_mica/live-data/'+k.slice(5)+'.js']))
        res.end(fs.readFileSync(file,'utf8').replace(/<script type="importmap">.*?<\/script>/,'<script type="importmap">'+JSON.stringify({imports:map})+'</script>').replace('</body>','<script type="module" src="'+c.base+'_mica/live.js"></script></body>'));return
      }
      fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
    } catch {
      res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'})
      fs.createReadStream(path.join(c.outDir,'404.html')).on('error',()=>res.end('<!doctype html><meta charset="utf-8"><title>404</title><main style="margin:12vh auto;max-width:40rem;font:18px system-ui"><h1>404 · 页面未找到</h1><p>找不到这个地址对应的页面。</p><a href="'+c.base+'">返回首页 →</a></main>')).pipe(res)
    }
  })
  let listening = port
  await new Promise((resolve,reject)=>{
    function failed(error) {
      if (error.code==='EADDRINUSE' && !args.includes('--port') && listening<port+10) {
        console.log('  端口 '+listening+' 已占用，尝试下一个端口')
        server.listen(++listening,'127.0.0.1')
      } else reject(error.code==='EADDRINUSE' ? Error('端口 '+listening+' 已占用，请用 --port 指定可用端口') : error)
    }
    server.on('error',failed).once('listening',()=>{server.off('error',failed);resolve()}).listen(listening,'127.0.0.1')
  })
  console.log('\n  '+heading+'  /  '+(command==='dev'?'开发服务':'静态预览')+'\n\n  '+color('1;36','➜')+'  本地   http://127.0.0.1:'+listening+c.base+(command==='dev'?'\n  ✓  正在监听 Markdown、资源与配置':'')+'\n')
  if (command === 'dev') {
    const watcher = watch([c.srcDir,c.publicDir,...c.watchFiles,path.join(root,'mica.config.mjs')],{ignoreInitial:true})
    let timer, queue = Promise.resolve(), changedAsset=false
    watcher.on('all',(event,file) => {
      changedAsset ||= !file.toLowerCase().endsWith('.md') || file.split(path.sep).includes('.config')
      clearTimeout(timer)
      timer = setTimeout(() => {
        const reloadAsset=changedAsset
        changedAsset=false
        queue = queue.then(async () => {
          const start=performance.now()
          broadcast('building',true)
          const nextDir = c.outDir===first ? path.join(previewRoot,'b') : first
          const next = (await build(root,nextDir)).config
          const ms=Math.round(performance.now()-start)
          const blocks=Object.entries(next.live.imports).filter(([k,v])=>k.startsWith('mica:blocks-') && c.live.imports[k]!==v).map(([k,v])=>[Number(k.slice('mica:blocks-'.length)),v])
          broadcast('built',{ms,blocks,catalog:next.live.imports['mica:catalog'],reload:reloadAsset || c.live.shape!==next.live.shape || c.base!==next.base})
          watcher.add([next.srcDir,next.publicDir,...next.watchFiles])
          c = next
          console.log(heading+'  ✓  已更新  ·  '+ms+' ms')
        }).catch(error => {console.error(heading+'  ×  '+error.message);broadcast('issue',error.message)})
      },120)
    })
  }
}
main().catch(error => {console.error(color('31','✗')+' '+error.message); process.exitCode = 1})

