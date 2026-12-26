import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {build} from '../src/build.js'

test('theme pages, plugin hooks, code imports and optional routes in a subdirectory',async t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'mica-extensions-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  function put(name,body){
    const file=path.join(root,name)
    fs.mkdirSync(path.dirname(file),{recursive:true})
    fs.writeFileSync(file,body)
  }
  const config=(enabled)=>put('mica.config.mjs',`export default {base:'/book/',themeDir:'theme',plugins:['plugin.mjs'],specialPages:{about:${enabled},home:${enabled},tags:${enabled}},sidebarBrand:false,markdown:{image:{lazyLoad:true}}}`)
  const html=name=>fs.readFileSync(path.join(root,'dist',name),'utf8')
  config(true)
  put('plugin.mjs',`export default {transform:s=>s.replaceAll('PRODUCT','Atlas'),markdown(md){md.renderer.rules.hr=()=>'<hr class="atlas-rule">'}}`)
  put('theme/pages/about.md','# About\n\nTheme version.')
  put('docs/.config/home.md','---\ntitle: Custom landing\n---\n## Landing body\n\nContent from region.')
  put('docs/.config/header.md','[First](/index.md)\n\n~~~js mica:mount\nconst browser=window\nexport default ({el})=>{el.dataset.enhanced=browser.location.pathname}\n~~~')
  put('docs/.config/footer.md','Custom footer')
  put('docs/.config/menu.md','---\nitems: [{label: Guides, href: /introduction.html}]\n---')
  put('docs/.config/404.md','Custom recovery text.\n\n~~~js mica:config\nexport default async ({base})=>({title:"Missing shelf "+base})\n~~~')
  put('docs/.plugins/defaults.mjs',"export default {frontmatter(meta,{scope}){return {description:'Edition '+scope.edition}}}")
  put('docs/.private/note.md','Private draft sentinel')
  put('theme/style.css','.docs-brand { color: teal }')
  put('docs/_pages/about.md','# About\n\nProject version.')
  put('docs/_pages/f.js','// #region one\nconst x = 42\n// #endregion one')
  put('docs/_pages/part.txt','omit\n## PRODUCT {#atlas}\n\n----')
  put('docs/index.md',[
    '---','tags: [api]','---','# Start','[[toc]]','<!--@include: ./_pages/part.txt{2,}-->',
    '::: code-group','<<< @/_pages/f.js#one{1 js:line-numbers=7} [Example]',':::',
    '> [!CAUTION]','> Alert','', '![Photo](/photo.svg)', '',
    '[About](./about#top)', '','~~~js','const sample = 2 // [!code focus]','~~~'
  ].join('\n'))
  await build(root)
  const page=html('introduction.html')
  for(const term of ['id="atlas"','href="#atlas"','atlas-rule','role="tab"','Example','md-numbered','line highlighted','line focused','Alert','loading="lazy"','/book/about.html#top','/book/_mica/theme/style.css']) assert.ok(page.includes(term),term)
  assert.match(html('index.html'),/Custom landing/)
  assert.match(html('index.html'),/Content from region/)
  assert.match(html('index.html'),/Custom footer/)
  assert.match(html('404.html'),/Missing shelf \/book\//)
  assert.match(page,/Edition current/)
  for(const dir of ['.config','.plugins','.private']) assert.ok(!fs.existsSync(path.join(root,'dist',dir)))
  assert.doesNotMatch(html('sitemap.xml'),/defaults|note\.html|header\.html/)
  assert.ok(!page.includes('class="docs-brand"'))
  assert.match(html('about.html'),/Project version/)
  assert.doesNotMatch(html('about.html'),/查看 Markdown 源码/)
  config(false)
  await build(root)
  for(const name of ['about.html','tags.html']) assert.ok(!fs.existsSync(path.join(root,'dist',name)))
  assert.doesNotMatch(html('sitemap.xml'),/about\.html|tags\.html/)
  assert.match(html('404.html'),/id="not-found-heading"/)
  assert.match(html('index.html'),/url=\/book\/introduction.html/)
})
