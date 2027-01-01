import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { build, shipped } from '../src/build.js'

function site(t, config) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mica-icons-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  fs.cpSync(shipped('../starter'), root, { recursive: true })
  const put = (name, data) => {
    const file = path.join(root, name)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, data)
  }
  put('mica.config.mjs', config)
  put('docs/article.md', '---\ntitle: Article\n---\n# Article\n')
  put('docs/star.md', '---\ntitle: Star\nicon: i-gear\n---\n# Star\n')
  put('docs/custom.md', '---\ntitle: Custom\nicon: /icons/custom.svg\n---\n# Custom\n')
  put('docs/.config/menu.md', '---\nitems:\n  - label: Tools\n    children:\n      - { label: Article, href: /article.html }\n---\n')
  put('public/icons/custom.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/></svg>')
  return { root, put }
}

test('site icon defaults, custom page icon images and expanded theme toggle', async t => {
  const { root, put } = site(t, "export default { icon: 'i-gear' }")
  await build(root)
  let html = fs.readFileSync(path.join(root, 'dist/article.html'), 'utf8')
  assert.match(html, /<use href="#i-gear"/)
  assert.match(html, /src="\/icons\/custom.svg"/)
  assert.match(html, /class="icon docs-page-icon"/)
  assert.doesNotMatch(html, /theme-merged/)
  assert.match(html, /docs-theme-cycle/)
  assert.match(html, /docs-menu-group/)
  assert.doesNotMatch(html, /mica-collapse/)
  assert.match(html, /menu-options unmerged/)
  const css = fs.readdirSync(path.join(root, 'dist/_mica')).filter(name => /^style-.*\.css$/.test(name))
    .map(name => fs.readFileSync(path.join(root, 'dist/_mica', name), 'utf8')).join('\n')
  assert.match(css, /\.docs-theme-cycle/)
  assert.match(css, /blur\(24px\)/)

  await new Promise(resolve => setTimeout(resolve, 20))
  put('mica.config.mjs', "export default { icon: '/icons/custom.svg', mergeMenus: true }")
  await build(root)
  html = fs.readFileSync(path.join(root, 'dist/article.html'), 'utf8')
  assert.match(html, /theme-merged/)
  assert.doesNotMatch(html, /docs-theme-cycle/)
  assert.match(html, /<link rel="icon" href="\/icons\/custom.svg">/)
  assert.match(html, /src="\/icons\/custom.svg" width="36"/)
})

test('invalid configured icon is rejected', async t => {
  const { root } = site(t, "export default { icon: 'XXX' }")
  await assert.rejects(build(root), /icon 需要是内置图标名称或图片路径/)
})
