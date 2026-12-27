import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {build,shipped} from '../src/build.js'

test('production rebuilds cannot invalidate a running dev import map', {timeout:90000}, async t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'mica-dev-test-'))
  fs.cpSync(shipped('../starter'),root,{recursive:true})
  const server=spawn(process.execPath,[shipped('../bin/mica-docs.js'),'dev'],{cwd:root,windowsHide:true})
  const stopped=once(server,'exit')
  t.after(async ()=>{
    if(server.exitCode===null && server.signalCode===null) server.kill()
    await stopped
    fs.rmSync(root,{recursive:true,force:true,maxRetries:3})
  })
  let output=''
  const base=await new Promise((resolve,reject)=>{
    server.stdout.on('data',chunk=>{
      output+=chunk
      const address=output.match(/http:\/\/127\.0\.0\.1:\d+\//)
      if(address) resolve(address[0])
    })
    server.stderr.on('data',chunk=>{output+=chunk})
    server.once('error',reject)
    server.once('exit',()=>reject(new Error(output)))
  })
  const catalog=base+'_mica/live-data/catalog.js'
  const original=await (await fetch(catalog)).text()
  assert.match(original,/export default/)
  assert.ok(!fs.existsSync(path.join(root,'dist')))
  // Rebuild and remove production assets while the dev client is still connected.
  await build(root)
  fs.rmSync(path.join(root,'dist','_mica'),{recursive:true})
  const response=await fetch(catalog)
  assert.equal(response.status,200)
  assert.equal(await response.text(),original)
  assert.match(await (await fetch(base+'introduction.html')).text(),/mica:catalog/)
})
