---
title: 插件 API
description: 插件对象、三个钩子的参数与返回值、文件发现顺序、页面上下文和报错格式。
group: 插件
tags: [插件]
order: 5.8
---

## 插件对象

默认导出一个对象，可提供三个钩子，以及用于报错的名称：

| 字段 | 类型 | 作用 |
| --- | --- | --- |
| `name` | 字符串，可选 | 出现在错误信息中；省略时显示 `plugin` |
| `markdown` | 函数，可选 | `(md, config) => void`，每次构建调用一次，同步执行 |
| `transform` | 函数，可选 | `(source, ctx) => string \| undefined`，可返回 Promise |
| `frontmatter` | 函数，可选 | `(meta, ctx) => object \| undefined`，可返回 Promise |

类型不符时构建会在加载阶段终止，提示 `插件需要默认导出对象：<路径>` 或 `名称.钩子 需要是函数`。`markdown` 的返回值会被忽略，写成异步函数时注册不会等待它完成，因此不要在 `markdown` 里使用 `await`。

## 文件发现与顺序 {#discovery}

在当前项目的 `srcDir/.plugins/` 创建模块，推荐统一使用 `.mjs`。构建器只扫描该目录第一层的 `.js` 和 `.mjs` 文件，跳过以点开头的文件名和子目录，并按文件名排序。可以用 `10-terms.mjs`、`20-shortcuts.mjs` 控制加载顺序。

也可以在 `mica.config.mjs` 中用 `plugins` 显式指定：

~~~js
import badges from './build/badges.mjs'

export default {
  plugins: [
    badges,                     // 已导入的对象
    './build/order.mjs'         // 字符串相对项目根解析
  ]
}
~~~

`plugins` 中的模块先执行（按数组顺序），随后是 `.plugins` 目录中发现的模块。同一路径只加载一次，例如同时写 `'docs/.plugins/reading-key.mjs'` 与目录中的同名文件不会执行两次。字符串路径也支持绝对路径。读取配置时会重新导入 `.plugins` 和 `plugins` 字符串指向的文件，修改后开发服务可以热重建；通过 `mica.config.mjs` 直接导入的对象会复用 Node.js 模块缓存，调试这类插件时需要重启开发服务。

## 调用顺序

对每份源文，构建器按下面的顺序执行：

1. 依次调用所有插件的 `transform(source, ctx)`。前一个插件的返回值作为后一个插件的输入；返回 `undefined` 或 `null` 时保留上一步结果。
2. 解析文件开头的 YAML frontmatter，得到 `meta` 与正文。
3. 依次调用所有插件的 `frontmatter(meta, ctx)`。每个插件收到当前字段的浅副本，返回对象后与 `meta` 合并，合并后的结果继续传给下一个插件。
4. 构建器继续解析 Markdown，生成路由、标签、搜索和 RSS 等页面数据。

所有插件的 `transform` 都先于任何插件的 `frontmatter`；同一类钩子内部按插件顺序执行。`markdown(md, config)` 在创建解析器时执行一次，早于所有页面处理；它在 `config.markdown.config` 和 `config.extendMarkdown` 之后调用，因此可以覆盖内置渲染规则。

`transform` 和 `frontmatter` 只处理文档页面与特殊页面，不处理 `.config/` 中的区域文件；`markdown` 注册的规则会作用于所有由该解析器渲染的 Markdown，包括区域正文。

## 文件上下文

`transform` 与 `frontmatter` 的第二个参数是同一份上下文对象：

| 字段 | 值 |
| --- | --- |
| `file` | 当前文档的绝对源路径；主题提供的特殊页也是文件路径 |
| `srcDir` | 文档根目录的绝对路径，随 `srcDir` 配置变化 |
| `scope.locale` | 当前语言 ID，例如 `zh-CN`、`en` |
| `scope.edition` | 当前版本 ID，例如 `current`、`v1` |
| `scope.dir` | 当前语言与版本组合的内容根目录绝对路径 |
| `scope.prefix` | 该组合的输出前缀，默认组合为 `''`，例如 `en/` |
| `addWatchFile(path)` | 登记开发监听；相对路径以当前文档所在目录为基准，支持绝对路径 |

上下文为每个页面新建一次。`addWatchFile` 把路径加入本次构建的全局监听集合，开发服务在文件变化时重建整个站点。页面集合包含主题提供的特殊页；需要只处理普通文章时，按 `ctx.file` 是否位于 `.pages`、`_pages` 或主题目录判断，或检查 `ctx.scope`。

## Markdown-it 环境

`markdown(md, config)` 注册的规则在解析每篇文章时收到解析状态，`state.env` 包含：

| 字段 | 说明 |
| --- | --- |
| `frontmatter` | 经过所有 `frontmatter` 钩子合并后的页面字段 |
| `file` | 当前文档相对于当前语言/版本内容根的路径，例如 `guide/button.md` |
| `scope` | 当前的 `locale`、`edition`、`dir`、`prefix` |
| `headings` | 已收集的标题列表，元素为 `{ level, title, id }` |

mica 内置的标题收集、图片地址改写和站内链接转换都是核心规则，注册在插件规则之前，所以插件核心规则读到的 `headings` 已填充，链接的 `href` 也已转换成带 `base` 的输出地址。区域文件渲染时 `env.file` 是区域名加 `.md`，例如 `header.md`，`env.frontmatter` 是该区域的字段。

## 返回值与错误

| 钩子 | 允许的返回值 | 返回 `undefined` 或 `null` |
| --- | --- | --- |
| `transform` | 新的源文字符串 | 不修改源文 |
| `frontmatter` | 要合并的普通对象 | 不修改字段 |
| `markdown` | 无 | — |

错误处理规则：

- 返回值类型不符时抛出 `名称.transform 必须返回字符串` 或 `名称.frontmatter 必须返回对象`，数组也会被拒绝。
- 钩子或 Markdown 规则抛出的异常会中止本次构建。处理页面时，错误信息前会附加源文件相对路径，形如 `guide/button.md — 原因`；插件加载和校验失败没有这个前缀，但会带插件路径或名称。
- 产物先写入临时目录，全部页面成功后才替换输出目录，因此构建失败不会破坏上一次成功发布的产物。`npm run docs:dev`（或 `mica-docs dev`）在系统临时目录中重新构建，不覆盖 `dist`。

更多报错与定位方法见[调试与分发](plugin-debug.md#errors)。

## 示例：按语言补默认状态

下面只给英文文档补默认状态，并保留作者手写的值。给插件增加这个钩子后，打开任意未指定状态的英文文章，可以在页首看到结果。

~~~js
export default {
  name: 'english-status',
  frontmatter(meta, { scope }) {
    if (scope.locale === 'en' && meta.status === undefined) {
      return { status: 'Reviewed', statusVariant: 'success' }
    }
  }
}
~~~

## 示例：从外部文件取得内容

将单独一行的 `{{release-note}}` 当作发布说明占位符。以下实现读取 UTF-8 文本，登记依赖并把内容交回解析器。请在 `docs/.partials/release.md` 创建说明文件。

~~~js
import { readFile } from 'node:fs/promises'
import path from 'node:path'

export default {
  name: 'release-note',
  async transform(source, ctx) {
    if (!source.includes('{{release-note}}')) return
    const file = path.join(ctx.srcDir, '.partials/release.md')
    ctx.addWatchFile(file)
    const note = await readFile(file, 'utf8')
    return source.replace(/^\{\{release-note\}\}$/gm, () => note.trimEnd())
  }
}
~~~

`transform` 收到的是原始文本，围栏里的占位符也可能匹配。如果规则需要区分代码、引文和正文，使用 [Markdown 规则](plugin-markdown.md)中的 token 写法。渲染用户输入时用 `md.utils.escapeHtml` 转义文本。

## 构建与浏览器的分工

这些钩子运行在 Node.js，可以读取本地文件。要对读者的点击或动画作出反应，请使用[区域脚本](regions.md#lifecycle)。测试插件时，分别放置一个普通段落、一个行内代码和一个围栏，再用 `npm run docs:build`（或 `mica-docs build`）检查生成的 HTML。插件文件本身不会出现在输出、导航、搜索或 RSS 中。
