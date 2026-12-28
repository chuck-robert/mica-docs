import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {build} from '../src/build.js'

test('language/version partitions, flat routes, category fallback, metadata and assets',async t=>{
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'mica-scopes-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  function put(file,content) {
    const target=path.join(root,file)
    fs.mkdirSync(path.dirname(target),{recursive:true})
    fs.writeFileSync(target,content)
  }
  put('mica.config.mjs',`export default {
    base:'/book/', flatRoutes:true, pagination:false, defaultLocale:'system',fallbackLocale:'zh',
    locales:[{id:'zh',dir:'.'},{id:'en',dir:'en'}],versions:[{id:'latest',dir:'.'},{id:'v1',dir:'v1'}]
  }`)
  for (const dir of ['','en/','v1/','v1/en/']) put('docs/'+dir+'index.md','# Home')
  put('docs/en/guide/page.md','---\ngroup: Guides\ncover: sample.svg\niconColor: random\nupdatedAt: 2020-03-01\n---\n# Guide\n\n[Home](../index.md#top)\n\n:icon[i-search]{color="#abc"}')
  put('docs/en/guide/sample.svg','<svg/>')
  put('docs/en/overview.md','---\ntype: category\ngroup: Guides\n---\n# Overview')
  put('docs/v1/guide.md','---\ngroup: History\n---\n# Old guide')
  const result = await build(root)
  assert.equal(result.count,8)
  const read=file=>fs.readFileSync(path.join(root,'dist',file),'utf8')
  const page=read('en/page.html')
  for (const expected of ['lang="en"','/book/en/guide/sample.svg','/book/en/index.html#top','/book/en/overview.html','2020-03-01','color:#abc']) assert.ok(page.includes(expected),expected)
  assert.ok(!page.includes('class="docs-pagination"'))
  const sidebar=page.match(/<nav[^>]*aria-label="文档目录"[^>]*>([\s\S]*?)<\/nav>/)[1]
  assert.equal(sidebar.split('href="/book/en/overview.html"').length-1,1)
  assert.match(sidebar,/<a\b[^>]*href="\/book\/en\/overview.html"[^>]*>Guides<\/a>/)
  assert.match(read('en/overview.html'),/class="docs-category-list"[\s\S]*?href="\/book\/en\/page.html"/)
  const crumb=read('v1/guide.html').match(/<nav class="breadcrumb docs-breadcrumb"[^>]*>([\s\S]*?)<\/nav>/)[1]
  const category=crumb.match(/href="\/book\/(v1\/categories\/[^"]+\.html)"/)[1]
  assert.doesNotMatch(crumb,/首页|文档<|<a[^>]*>Home</)
  assert.match(read(category),/class="docs-category-list"[\s\S]*?href="\/book\/v1\/guide.html"/)
  assert.ok(!read(category).includes('href="/book/en/page.html"'))
  assert.equal(fs.existsSync(path.join(root,'dist/en/categories')),false)
  assert.equal(read('en/guide/sample.svg'),'<svg/>')
  put('docs/en/page.md','# Conflict')
  await assert.rejects(build(root),/重复输出.*guide[\\/]page.md.*page.md/)
})
