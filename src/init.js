import fs from 'node:fs'
import path from 'node:path'
import { emitKeypressEvents } from 'node:readline'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const self = require('../package.json')
const SELF_NAME = self.name
const color = (code, text) => (process.stdout.isTTY || process.env.FORCE_COLOR) && !('NO_COLOR' in process.env) ? '\x1b[' + code + 'm' + text + '\x1b[0m' : text
const posix = value => value.split(path.sep).join('/')
const relativeDisplay = (root, file) => posix(path.relative(root, file)) || '.'
const quote = value => "'" + String(value)
  .replaceAll('\\', '\\\\')
  .replaceAll("'", "\\'")
  .replaceAll('\n', '\\n')
  .replaceAll('\r', '\\r') + "'"

const TEMPLATES = {
  en: {
    defaultTitle: 'My Docs',
    defaultDescription: 'A documentation site built with Markdown.',
    configComment: '// Mica Docs configuration. Relative paths are resolved from the project directory.',
    index: (title, description) => `---
title: ${JSON.stringify(title)}
description: ${JSON.stringify(description)}
---

## Start reading

Open the [manual](./introduction.md), or edit this file to change the home page.
`,
    introduction: (title, srcLabel, configLabel) => `# ${title}

## Start writing

:icon[i-sparkles] Add Markdown files under \`${srcLabel}\`.

::: tip Tip
Change the site name and production URL in \`${configLabel}\`.
:::
`,
    files: {
      'header.md': '[Home](/) · [Manual](/introduction.md)\n',
      'footer.md': '[Manual](/introduction.md) · [RSS](/rss.xml)\n',
      'menu.md': '---\nitems:\n  - { label: Manual, href: /introduction.html }\n---\n',
      '404.md': '---\ntitle: Page not found\nlabel: Docs index / 404\nsearch: Search documentation\nempty: No matching page. Try another keyword.\nback: ← Back home\n---\n\nThis address has no matching document. Enter a title or keyword to continue.\n',
      'home.md': '---\n{}\n---\n'
    },
    llms: title => `# ${title}\n\n- [Home](./index.html)\n`
  },
  'zh-CN': {
    defaultTitle: '我的文档',
    defaultDescription: '用 Markdown 编写的文档站点。',
    configComment: '// Mica Docs 配置；相对路径以运行 mica-docs 的项目目录为基准。',
    index: (title, description) => `---
title: ${JSON.stringify(title)}
description: ${JSON.stringify(description)}
---

## 开始阅读

访问[使用手册](./introduction.md)，或编辑此文件来修改首页。
`,
    introduction: (title, srcLabel, configLabel) => `# ${title}

## 开始编写

:icon[i-sparkles] 在 \`${srcLabel}\` 中添加 Markdown 文件。

::: tip 提示
在 \`${configLabel}\` 中修改站点名称和生产域名。
:::
`,
    files: {
      'header.md': '[首页](/) · [使用手册](/introduction.md)\n',
      'footer.md': '[使用手册](/introduction.md) · [RSS](/rss.xml)\n',
      'menu.md': '---\nitems:\n  - { label: 使用手册, href: /introduction.html }\n---\n',
      '404.md': '---\ntitle: 页面未找到\nlabel: 文档索引 / 404\nsearch: 搜索文档目录\nempty: 没有匹配的文档，请换个关键词。\nback: ← 返回首页\n---\n\n这个地址没有对应的文档。输入标题或关键词，继续查找你要读的内容。\n',
      'home.md': '---\n{}\n---\n'
    },
    llms: title => `# ${title}\n\n- [首页](./index.html)\n`
  },
  'zh-TW': {
    defaultTitle: '我的文件',
    defaultDescription: '用 Markdown 編寫的文件站點。',
    configComment: '// Mica Docs 設定檔；相對路徑以執行 mica-docs 的專案目錄為基準。',
    index: (title, description) => `---
title: ${JSON.stringify(title)}
description: ${JSON.stringify(description)}
---

## 開始閱讀

瀏覽[使用手冊](./introduction.md)，或編輯此檔案來修改首頁。
`,
    introduction: (title, srcLabel, configLabel) => `# ${title}

## 開始編寫

:icon[i-sparkles] 在 \`${srcLabel}\` 中新增 Markdown 檔案。

::: tip 提示
在 \`${configLabel}\` 中修改站點名稱和生產網域。
:::
`,
    files: {
      'header.md': '[首頁](/) · [使用手冊](/introduction.md)\n',
      'footer.md': '[使用手冊](/introduction.md) · [RSS](/rss.xml)\n',
      'menu.md': '---\nitems:\n  - { label: 使用手冊, href: /introduction.html }\n---\n',
      '404.md': '---\ntitle: 找不到頁面\nlabel: 文件索引 / 404\nsearch: 搜尋文件\nempty: 沒有符合的文件，請更換關鍵字。\nback: ← 返回首頁\n---\n\n此地址沒有對應的文件。請輸入標題或關鍵字，繼續尋找你要閱讀的內容。\n',
      'home.md': '---\n{}\n---\n'
    },
    llms: title => `# ${title}\n\n- [首頁](./index.html)\n`
  }
}

const TEXT = {
  en: {
    ...TEMPLATES.en,
    languagePrompt: 'Language / 语言  1) English  2) 简体中文  3) 繁體中文',
    languagePlaceholder: 'English',
    invalidLanguage: 'Please enter 1, 2, or 3.',
    setup: 'Setup',
    hint: 'Press Enter to accept the default value shown in gray. Ctrl+C cancels.',
    configDir: 'Config directory',
    srcDir: 'Markdown source directory',
    title: 'Site title',
    description: 'Site description',
    theme: 'Default color scheme  1) System  2) Light  3) Dark',
    themeDefault: 'System',
    scripts: 'Add dev / build / preview scripts to package.json?',
    prefixQuestion: 'Add a prefix to the scripts (e.g. docs:dev)?',
    prefix: 'Script prefix',
    yes: 'Yes',
    no: 'No',
    overwrite: file => `Config file ${file} already exists. Overwrite it?`,
    configExists: file => `Config file already exists: ${file} (use --force to overwrite)`,
    cancelled: file => `Cancelled: config file already exists: ${file}`,
    invalidYN: 'Please enter y or n.',
    invalidTheme: 'Enter 1, 2, 3, or system, light, dark.',
    nonInteractive: 'Interactive input is unavailable. Use mica-docs init --yes to accept the defaults.',
    themeError: 'theme must be system, light, or dark',
    configError: '--config needs a directory or file path',
    parseError: (file, message) => `Cannot parse ${file}: ${message}`,
    objectError: file => `${file} must be a JSON object`,
    reportDone: 'Initialized',
    reportConfig: 'Config',
    reportDocs: 'Docs',
    reportScripts: 'Scripts',
    reportKept: (shown, more) => `Kept existing: ${shown}${more ? ' and ' + more + ' more' : ''}`,
    configInsideDocs: 'The config file is inside the docs directory and will be copied as a static asset. Move it to the project root or a dot directory.',
    nextSteps: 'Next steps',
    themeMap: { '1': 'system', '2': 'light', '3': 'dark', system: 'system', light: 'light', dark: 'dark' }
  },
  'zh-CN': {
    ...TEMPLATES['zh-CN'],
    languagePrompt: 'Language / 语言  1) English  2) 简体中文  3) 繁體中文',
    languagePlaceholder: 'English',
    invalidLanguage: '请输入 1、2 或 3。',
    setup: '初始化向导',
    hint: '直接回车使用灰色显示的默认值，Ctrl+C 取消。',
    configDir: '配置文件目录',
    srcDir: 'Markdown 文档目录',
    title: '站点标题',
    description: '站点描述',
    theme: '默认配色  1) 跟随系统  2) 浅色  3) 深色',
    themeDefault: '跟随系统',
    scripts: '把 dev / build / preview 脚本写入 package.json？',
    prefixQuestion: '为脚本添加前缀（例如 docs:dev）？',
    prefix: '脚本前缀',
    yes: '是',
    no: '否',
    overwrite: file => `配置文件 ${file} 已存在，覆盖它吗？`,
    configExists: file => `配置文件已存在：${file}（使用 --force 覆盖）`,
    cancelled: file => `已取消：配置文件已存在 ${file}`,
    invalidYN: '请输入 y 或 n。',
    invalidTheme: '请输入 1、2、3 或 system、light、dark。',
    nonInteractive: '当前终端不支持交互输入，请使用 mica-docs init --yes 采用默认值',
    themeError: 'theme 需要是 system、light 或 dark',
    configError: '--config 需要一个目录或文件路径',
    parseError: (file, message) => `无法解析 ${file}：${message}`,
    objectError: file => `${file} 需要是 JSON 对象`,
    reportDone: '初始化完成',
    reportConfig: '配置',
    reportDocs: '文档',
    reportScripts: '脚本',
    reportKept: (shown, more) => `已存在并保留：${shown}${more ? ' 等 ' + more + ' 个文件' : ''}`,
    configInsideDocs: '配置文件位于文档目录内，构建时会作为静态资源复制；建议把配置放到项目根或点目录。',
    nextSteps: '下一步',
    themeMap: { '1': 'system', '2': 'light', '3': 'dark', system: 'system', light: 'light', dark: 'dark', '跟随系统': 'system', '浅色': 'light', '深色': 'dark' }
  },
  'zh-TW': {
    ...TEMPLATES['zh-TW'],
    languagePrompt: 'Language / 语言  1) English  2) 简体中文  3) 繁體中文',
    languagePlaceholder: 'English',
    invalidLanguage: '請輸入 1、2 或 3。',
    setup: '初始化嚮導',
    hint: '直接按 Enter 使用灰色顯示的預設值，Ctrl+C 取消。',
    configDir: '設定檔目錄',
    srcDir: 'Markdown 文件目錄',
    title: '網站標題',
    description: '網站描述',
    theme: '預設配色  1) 跟隨系統  2) 淺色  3) 深色',
    themeDefault: '跟隨系統',
    scripts: '把 dev / build / preview 腳本寫入 package.json？',
    prefixQuestion: '為腳本加入前綴（例如 docs:dev）？',
    prefix: '腳本前綴',
    yes: '是',
    no: '否',
    overwrite: file => `設定檔 ${file} 已存在，要覆寫嗎？`,
    configExists: file => `設定檔已存在：${file}（使用 --force 覆寫）`,
    cancelled: file => `已取消：設定檔已存在 ${file}`,
    invalidYN: '請輸入 y 或 n。',
    invalidTheme: '請輸入 1、2、3 或 system、light、dark。',
    nonInteractive: '目前終端不支援互動輸入，請使用 mica-docs init --yes 採用預設值',
    themeError: 'theme 需要是 system、light 或 dark',
    configError: '--config 需要一個目錄或檔案路徑',
    parseError: (file, message) => `無法解析 ${file}：${message}`,
    objectError: file => `${file} 需要是 JSON 物件`,
    reportDone: '初始化完成',
    reportConfig: '設定檔',
    reportDocs: '文件',
    reportScripts: '腳本',
    reportKept: (shown, more) => `已存在並保留：${shown}${more ? ' 等 ' + more + ' 個檔案' : ''}`,
    configInsideDocs: '設定檔位於文件目錄內，建置時會作為靜態資源複製；建議把設定檔放到專案根目錄或點目錄。',
    nextSteps: '下一步',
    themeMap: { '1': 'system', '2': 'light', '3': 'dark', system: 'system', light: 'light', dark: 'dark', '跟隨系統': 'system', '淺色': 'light', '深色': 'dark' }
  }
}

function normalizeLanguage(value) {
  const text = String(value ?? '').trim().toLowerCase()
  if (!text || text === '1' || text === 'en' || text === 'english') return 'en'
  if (text === '2' || text === 'zh-cn' || text === 'zh_cn' || text === 'zh-hans' || text === '简体中文' || text === '简体') return 'zh-CN'
  if (text === '3' || text === 'zh-tw' || text === 'zh_tw' || text === 'zh-hk' || text === 'zh-hant' || text === '繁體中文' || text === '繁体中文' || text === '繁體' || text === '繁体') return 'zh-TW'
  return undefined
}

function normalizeTheme(value, lang) {
  return TEXT[lang].themeMap[String(value ?? '').trim().toLowerCase()]
}

const normalizePrefix = value => String(value).trim().replace(/:+$/, '') || 'docs'

function defaultTitle(root, lang) {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
    if (typeof pkg.name === 'string' && pkg.name.trim()) return pkg.name.trim().replace(/^@[^/]+\//, '')
  } catch {}
  const resolved = path.resolve(root)
  const base = path.basename(resolved)
  return base && base !== '.' && base !== path.parse(resolved).root ? base : TEXT[lang].defaultTitle
}

function packageName(root) {
  const raw = path.basename(path.resolve(root)).toLowerCase()
  const name = raw.replace(/[^a-z0-9._~-]+/g, '-').replace(/^[._-]+|[-._]+$/g, '')
  return name || 'mica-docs-site'
}

function configFilePath(root, value) {
  const target = String(value).trim() || '.'
  if (/\.(?:m?js)$/i.test(target)) return path.resolve(root, target)
  return path.resolve(root, target, 'mica.config.mjs')
}

export function createLinePrompter({ input = process.stdin, output = process.stdout } = {}) {
  emitKeypressEvents(input)
  return {
    readLine(label, placeholder = '') {
      return new Promise(resolve => {
        const wasRaw = Boolean(input.isRaw)
        let value = ''
        const draw = () => output.write('\r\x1b[2K' + color('90', '  › ') + (value || color('90', placeholder)))
        output.write('\r\n' + color('36', '▸') + ' ' + label + '\r\n')
        draw()
        const cleanup = () => {
          input.off('keypress', onKey)
          if (input.isTTY && typeof input.setRawMode === 'function') input.setRawMode(wasRaw)
        }
        const finish = () => { cleanup(); output.write('\r\n'); resolve(value) }
        function onKey(str, key = {}) {
          if (key.ctrl && key.name === 'c') {
            cleanup()
            output.write('\r\n')
            process.exit(130)
            return
          }
          if (key.name === 'return' || key.name === 'enter') { finish(); return }
          if (key.name === 'backspace') {
            value = Array.from(value).slice(0, -1).join('')
            draw()
            return
          }
          if (key.ctrl && key.name === 'u') { value = ''; draw(); return }
          if (key.ctrl || key.meta) return
          if (typeof str === 'string') {
            const text = str.replace(/[\x00-\x1f\x7f]/g, '')
            if (text) { value += text; draw() }
          }
        }
        if (input.isTTY && typeof input.setRawMode === 'function') input.setRawMode(true)
        input.resume?.()
        input.on('keypress', onKey)
      })
    },
    close() {
      if (input.isTTY && typeof input.setRawMode === 'function') input.setRawMode(false)
      input.pause?.()
    }
  }
}

async function gather(root, options) {
  const explicitLang = options.lang ?? options.language
  if (explicitLang === true) throw Error('--lang needs a value')
  const selectedExplicit = explicitLang === undefined ? undefined : normalizeLanguage(explicitLang)
  if (explicitLang !== undefined && !selectedExplicit) throw Error('lang must be en, zh-CN, or zh-TW')
  const interactive = !options.yes
  if (interactive && !(process.stdin.isTTY && process.stdout.isTTY)) {
    throw Error(TEXT[selectedExplicit || 'en'].nonInteractive)
  }
  let lang = selectedExplicit
  let prompter
  if (interactive) {
    prompter = createLinePrompter()
    process.stdout.write('\r\n' + color('1;36', '◈ Mica Docs') + '\r\n')
  }
  try {
    if (interactive && !lang) {
      while (!lang) {
        const value = await prompter.readLine(TEXT.en.languagePrompt, TEXT.en.languagePlaceholder)
        lang = normalizeLanguage(value)
        if (!lang) process.stdout.write(color('31', '  ' + TEXT.en.invalidLanguage) + '\r\n')
      }
    }
    lang ||= 'en'
    const t = TEXT[lang]
    if (interactive) {
      process.stdout.write(color('36', '  ' + t.setup) + '\r\n' + color('90', '  ' + t.hint) + '\r\n')
    }
    const ask = async (label, fallback) => {
      const value = (await prompter.readLine(label, String(fallback))).trim()
      return value || fallback
    }
    const askChoice = async (label, fallback) => {
      while (true) {
        const value = (await prompter.readLine(label, fallback ? t.yes : t.no)).trim().toLowerCase()
        if (!value) return fallback
        if (['y', 'yes', '是', '1', 'true', t.yes.toLowerCase()].includes(value)) return true
        if (['n', 'no', '否', '0', 'false', t.no.toLowerCase()].includes(value)) return false
        process.stdout.write(color('31', '  ' + t.invalidYN) + '\r\n')
      }
    }
    const askTheme = async () => {
      while (true) {
        const value = (await prompter.readLine(t.theme, t.themeDefault)).trim()
        const theme = normalizeTheme(value || 'system', lang)
        if (theme) return theme
        process.stdout.write(color('31', '  ' + t.invalidTheme) + '\r\n')
      }
    }

    let configDir = options.configDir ?? options.config
    if (configDir === true) throw Error(t.configError)
    if (configDir !== undefined) configDir = String(configDir).trim() || '.'
    else configDir = interactive ? await ask(t.configDir, '.') : '.'
    const configFile = configFilePath(root, configDir)
    if (fs.existsSync(configFile) && !options.force) {
      if (!interactive) throw Error(t.configExists(configFile))
      const overwrite = await askChoice(t.overwrite(relativeDisplay(root, configFile)), false)
      if (!overwrite) throw Error(t.cancelled(configFile))
    }

    let srcDir = options.srcDir ?? options.src
    if (srcDir !== undefined) srcDir = String(srcDir).trim() || 'docs'
    else srcDir = interactive ? await ask(t.srcDir, 'docs') : 'docs'

    const titleDefault = defaultTitle(root, lang)
    let title = options.title
    if (title !== undefined) title = String(title).trim() || titleDefault
    else title = interactive ? await ask(t.title, titleDefault) : titleDefault

    let description = options.description
    if (description !== undefined) description = String(description).trim() || t.defaultDescription
    else description = interactive ? await ask(t.description, t.defaultDescription) : t.defaultDescription

    let theme = options.theme
    if (theme !== undefined) {
      theme = normalizeTheme(theme, lang)
      if (!theme) throw Error(t.themeError)
    } else theme = interactive ? await askTheme() : 'system'

    let scripts = options.scripts
    if (scripts === undefined) scripts = interactive ? await askChoice(t.scripts, true) : true

    let prefix = ''
    if (scripts) {
      if (options.prefix === false) prefix = ''
      else if (options.prefix === true) prefix = 'docs'
      else if (typeof options.prefix === 'string') prefix = normalizePrefix(options.prefix)
      else if (interactive) {
        const usePrefix = await askChoice(t.prefixQuestion, true)
        prefix = usePrefix ? normalizePrefix(await ask(t.prefix, 'docs')) : ''
      } else prefix = 'docs'
    }

    return { configFile, srcPath: path.resolve(root, srcDir), title, description, theme, scripts, prefix, lang, text: t }
  } finally {
    prompter?.close()
  }
}

function preparePackage(root, answers, t) {
  const file = path.join(root, 'package.json')
  const result = { file, packageJson: null, created: false, dependencyAdded: false, scripts: [] }
  if (!answers.scripts) return result
  let pkg
  if (fs.existsSync(file)) {
    try { pkg = JSON.parse(fs.readFileSync(file, 'utf8')) }
    catch (error) { throw Error(t.parseError(file, error.message)) }
    if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) throw Error(t.objectError(file))
  } else {
    pkg = { name: packageName(root), private: true, type: 'module', scripts: {} }
    result.created = true
  }
  if (!pkg.scripts || typeof pkg.scripts !== 'object' || Array.isArray(pkg.scripts)) pkg.scripts = {}
  if (!pkg.devDependencies || typeof pkg.devDependencies !== 'object' || Array.isArray(pkg.devDependencies)) pkg.devDependencies = {}
  const dependencies = pkg.dependencies && typeof pkg.dependencies === 'object' && !Array.isArray(pkg.dependencies) ? pkg.dependencies : {}
  if (dependencies[SELF_NAME] === undefined && pkg.devDependencies[SELF_NAME] === undefined) {
    pkg.devDependencies[SELF_NAME] = '^' + self.version
    result.dependencyAdded = true
  }
  const relConfig = relativeDisplay(root, answers.configFile)
  const configArg = relConfig === 'mica.config.mjs' ? '' : ' --config ' + JSON.stringify(relConfig)
  const prefix = answers.prefix ? answers.prefix + ':' : ''
  for (const command of ['dev', 'build', 'preview']) {
    const name = prefix + command
    pkg.scripts[name] = 'mica-docs ' + command + configArg
    result.scripts.push(name)
  }
  result.packageJson = pkg
  return result
}

function configSource({ title, description, srcDir, theme, lang, comment }) {
  return `${comment}
export default {
  title: ${quote(title)},
  lang: ${quote(lang)},
  defaultLocale: 'auto',
  site: 'http://localhost:4173',
  base: '/',
  srcDir: ${quote(srcDir)},
  theme: ${quote(theme)},
  home: {
    description: ${quote(description)}
  }
}
`
}

function detectPackageManager(root) {
  const agent = process.env.npm_config_user_agent || ''
  for (const pm of ['pnpm', 'yarn', 'bun', 'npm']) {
    if (agent.startsWith(pm + '/')) return pm
  }
  if (fs.existsSync(path.join(root, 'pnpm-lock.yaml'))) return 'pnpm'
  if (fs.existsSync(path.join(root, 'yarn.lock'))) return 'yarn'
  if (fs.existsSync(path.join(root, 'bun.lockb')) || fs.existsSync(path.join(root, 'bun.lock'))) return 'bun'
  return 'npm'
}

function runScript(pm, name) {
  if (pm === 'yarn') return 'yarn run ' + name
  return pm + ' run ' + name
}

function report(root, answers, pkg, files, t) {
  const log = console.log
  const relRoot = path.relative(process.cwd(), root)
  const configRel = relativeDisplay(root, answers.configFile)
  const srcRel = relativeDisplay(root, answers.srcPath)
  log('\n' + color('1;36', '◈ Mica Docs') + '  ' + color('32', '✓ ' + t.reportDone))
  log('  ' + color('36', t.reportConfig) + '  ' + configRel)
  log('  ' + color('36', t.reportDocs) + '  ' + (srcRel === '.' ? './' : srcRel + '/'))
  if (pkg.packageJson) log('  ' + color('36', t.reportScripts) + '  ' + pkg.scripts.join('  '))
  if (files.kept.length) {
    const shown = files.kept.slice(0, 3).map(file => relativeDisplay(root, file)).join(', ')
    log(color('90', '  ' + t.reportKept(shown, files.kept.length > 3 ? files.kept.length - 3 : 0)))
  }
  const inSrc = path.relative(answers.srcPath, answers.configFile)
  if (inSrc && !inSrc.startsWith('..') && !path.isAbsolute(inSrc) && !posix(inSrc).split('/').some(part => part.startsWith('.'))) {
    log(color('33', '  ! ' + t.configInsideDocs))
  }
  const pm = detectPackageManager(root)
  const needsInstall = Boolean(pkg.packageJson) && (
    pkg.created || pkg.dependencyAdded || !fs.existsSync(path.join(root, 'node_modules', '@stearsoft', 'mica-docs'))
  )
  const commands = []
  if (relRoot) commands.push('cd ' + (relRoot.startsWith('..') ? root : posix(relRoot)))
  if (needsInstall) commands.push(pm + ' install')
  if (pkg.packageJson) commands.push(runScript(pm, pkg.scripts[0]))
  else {
    const relConfig = configRel === 'mica.config.mjs' ? '' : ' --config ' + JSON.stringify(configRel)
    commands.push('npx @stearsoft/mica-docs dev' + relConfig)
  }
  log('\n  ' + color('36', t.nextSteps))
  for (const command of commands) log('    ' + command)
  log('')
}

export async function initProject(root, options = {}) {
  const rootPath = path.resolve(root)
  const answers = await gather(rootPath, options)
  const t = answers.text
  const pkg = preparePackage(rootPath, answers, t)
  const created = [], kept = []
  const writeIfMissing = (file, content) => {
    if (fs.existsSync(file)) { kept.push(file); return false }
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, content)
    created.push(file)
    return true
  }
  fs.mkdirSync(rootPath, { recursive: true })
  fs.mkdirSync(path.dirname(answers.configFile), { recursive: true })
  fs.writeFileSync(answers.configFile, configSource({
    title: answers.title,
    description: answers.description,
    srcDir: relativeDisplay(rootPath, answers.srcPath),
    theme: answers.theme,
    lang: answers.lang,
    comment: t.configComment
  }))
  created.push(answers.configFile)
  fs.mkdirSync(answers.srcPath, { recursive: true })

  const srcShown = relativeDisplay(rootPath, answers.srcPath)
  const configShown = relativeDisplay(rootPath, answers.configFile)
  writeIfMissing(path.join(answers.srcPath, 'index.md'), t.index(answers.title, answers.description))
  writeIfMissing(path.join(answers.srcPath, 'introduction.md'), t.introduction(
    answers.title,
    srcShown === '.' ? './' : srcShown + '/',
    configShown
  ))
  for (const [name, content] of Object.entries(t.files)) {
    writeIfMissing(path.join(answers.srcPath, '.config', name), content)
  }
  writeIfMissing(path.join(rootPath, 'public', 'robots.txt'), 'User-agent: *\nAllow: /\n')
  writeIfMissing(path.join(rootPath, 'public', 'llms.txt'), t.llms(answers.title))

  if (pkg.packageJson) {
    fs.mkdirSync(rootPath, { recursive: true })
    fs.writeFileSync(pkg.file, JSON.stringify(pkg.packageJson, null, 2) + '\n')
  }
  report(rootPath, answers, pkg, { created, kept }, t)
  return {
    root: rootPath,
    configFile: answers.configFile,
    srcDir: answers.srcPath,
    packageFile: pkg.file,
    scripts: pkg.scripts,
    lang: answers.lang,
    created,
    kept
  }
}
