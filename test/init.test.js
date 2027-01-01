import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { PassThrough } from 'node:stream'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createLinePrompter, initProject } from '../src/init.js'
import { settings } from '../src/build.js'

function temp(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mica-init-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  return root
}
const read = file => fs.readFileSync(file, 'utf8')
const bin = fileURLToPath(new URL('../bin/mica-docs.js', import.meta.url))

test('init writes config, starter docs and npm scripts with defaults', async t => {
  const root = temp(t)
  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ name: 'demo-site', scripts: { test: 'node --test' } }, null, 2))
  const result = await initProject(root, { yes: true })
  const configFile = path.join(root, 'mica.config.mjs')
  assert.ok(fs.existsSync(configFile))
  const config = await import(pathToFileURL(configFile).href)
  assert.equal(config.default.title, 'demo-site')
  assert.equal(config.default.lang, 'en')
  assert.equal(config.default.srcDir, 'docs')
  assert.equal(config.default.theme, 'system')
  assert.equal(config.default.home.description, 'A documentation site built with Markdown.')
  for (const file of ['docs/index.md', 'docs/introduction.md', 'docs/.config/header.md', 'docs/.config/404.md', 'public/robots.txt', 'public/llms.txt']) {
    assert.ok(fs.existsSync(path.join(root, file)), file)
  }
  assert.match(read(path.join(root, 'docs/index.md')), /title: "demo-site"/)
  assert.match(read(path.join(root, 'docs/index.md')), /## Start reading/)
  assert.match(read(path.join(root, 'docs/.config/header.md')), /\[Home\]/)
  const pkg = JSON.parse(read(path.join(root, 'package.json')))
  assert.equal(pkg.scripts.test, 'node --test')
  assert.equal(pkg.scripts['docs:dev'], 'mica-docs dev')
  assert.equal(pkg.scripts['docs:build'], 'mica-docs build')
  assert.equal(pkg.scripts['docs:preview'], 'mica-docs preview')
  assert.ok(pkg.devDependencies['@stearsoft/mica-docs'])
  assert.deepEqual(result.scripts, ['docs:dev', 'docs:build', 'docs:preview'])
})

test('init supports custom config and source directories while keeping existing docs', async t => {
  const root = temp(t)
  fs.mkdirSync(path.join(root, 'docs'))
  fs.writeFileSync(path.join(root, 'docs', 'index.md'), '# Existing\n')
  await initProject(root, {
    yes: true,
    configDir: 'config',
    srcDir: 'docs',
    title: 'Custom Site',
    description: 'Custom description',
    theme: 'light',
    prefix: false
  })
  assert.equal(read(path.join(root, 'docs', 'index.md')), '# Existing\n')
  assert.ok(fs.existsSync(path.join(root, 'docs', 'introduction.md')))
  assert.ok(fs.existsSync(path.join(root, 'config', 'mica.config.mjs')))
  const pkg = JSON.parse(read(path.join(root, 'package.json')))
  assert.equal(pkg.scripts.dev, 'mica-docs dev --config "config/mica.config.mjs"')
  assert.equal(pkg.scripts.build, 'mica-docs build --config "config/mica.config.mjs"')
  assert.ok(!('docs:dev' in pkg.scripts))
  const config = await settings(root, undefined, 'config/mica.config.mjs')
  assert.equal(config.title, 'Custom Site')
  assert.equal(config.theme, 'light')
  assert.equal(config.srcDir, path.join(root, 'docs'))
  assert.match(read(path.join(root, 'config', 'mica.config.mjs')), /title: 'Custom Site'/)
  await assert.rejects(settings(root, undefined, 'missing/mica.config.mjs'), /找不到配置文件/)
  const build = spawnSync(process.execPath, [bin, 'build', '--config', 'config'], { cwd: root, encoding: 'utf8', timeout: 120000 })
  assert.equal(build.status, 0, build.stderr || build.stdout)
  assert.ok(fs.existsSync(path.join(root, 'dist/index.html')))
})

test('init refuses an existing config unless --force is used', async t => {
  const root = temp(t)
  const configFile = path.join(root, 'mica.config.mjs')
  fs.writeFileSync(configFile, "export default { title: 'Old' }\n")
  await assert.rejects(initProject(root, { yes: true }), /Config file already exists/)
  assert.equal(read(configFile), "export default { title: 'Old' }\n")
  await initProject(root, { yes: true, force: true, title: 'New', scripts: false })
  assert.match(read(configFile), /title: 'New'/)
  assert.ok(!fs.existsSync(path.join(root, 'package.json')))
})

test('cli init --yes scaffolds and builds a site in a target directory', t => {
  const root = temp(t)
  const target = path.join(root, 'my-docs')
  const init = spawnSync(process.execPath, [bin, 'init', 'my-docs', '--yes'], { cwd: root, encoding: 'utf8', timeout: 120000 })
  assert.equal(init.status, 0, init.stderr || init.stdout)
  assert.match(init.stdout, /Initialized/)
  assert.ok(fs.existsSync(path.join(target, 'mica.config.mjs')))
  assert.ok(fs.existsSync(path.join(target, 'docs/index.md')))
  assert.ok(fs.existsSync(path.join(target, 'package.json')))
  const build = spawnSync(process.execPath, [bin, 'build'], { cwd: target, encoding: 'utf8', timeout: 120000 })
  assert.equal(build.status, 0, build.stderr || build.stdout)
  assert.ok(fs.existsSync(path.join(target, 'dist/index.html')))
  assert.ok(fs.existsSync(path.join(target, 'dist/introduction.html')))
})

test('init supports English, Simplified Chinese and Traditional Chinese templates', async t => {
  const cases = [
    { lang: 'en', index: /## Start reading/, header: /\[Home\]/, menu: /Manual/, description: 'A documentation site built with Markdown.' },
    { lang: 'zh-CN', index: /## 开始阅读/, header: /\[首页\]/, menu: /使用手册/, description: '用 Markdown 编写的文档站点。' },
    { lang: 'zh-TW', index: /## 開始閱讀/, header: /\[首頁\]/, menu: /使用手冊/, description: '用 Markdown 編寫的文件站點。' }
  ]
  for (const item of cases) {
    const root = temp(t)
    await initProject(root, { yes: true, lang: item.lang })
    const config = await import(pathToFileURL(path.join(root, 'mica.config.mjs')).href)
    assert.equal(config.default.lang, item.lang)
    assert.equal(config.default.home.description, item.description)
    assert.match(read(path.join(root, 'docs/index.md')), item.index)
    assert.match(read(path.join(root, 'docs/.config/header.md')), item.header)
    assert.match(read(path.join(root, 'docs/.config/menu.md')), item.menu)
  }
})

test('cli init --lang selects the template language', t => {
  const root = temp(t)
  const init = spawnSync(process.execPath, [bin, 'init', 'cn-docs', '--yes', '--lang', 'zh-CN'], { cwd: root, encoding: 'utf8', timeout: 120000 })
  assert.equal(init.status, 0, init.stderr || init.stdout)
  assert.match(init.stdout, /初始化完成/)
  assert.match(read(path.join(root, 'cn-docs/docs/.config/header.md')), /\[首页\]/)
})

test('line prompter hides the gray placeholder after typing', async () => {
  const input = new PassThrough()
  input.isTTY = true
  input.setRawMode = () => {}
  const chunks = []
  const output = { write: value => { chunks.push(value) } }
  const prompter = createLinePrompter({ input, output })
  const pending = prompter.readLine('Site title', 'My Docs')
  input.write('Hello')
  input.write('\r')
  assert.equal(await pending, 'Hello')
  prompter.close()
  assert.ok(chunks.some(chunk => chunk.includes('My Docs')))
  const lastInput = chunks.filter(chunk => chunk.includes('›')).at(-1)
  assert.ok(lastInput.includes('Hello'))
  assert.ok(!lastInput.includes('My Docs'))
})
