---
title: 实用配方
description: 可直接复制的完整插件：引入外部说明、用数据生成表格、按目录派生字段，以及构建时的内容提示。
group: 插件
tags: [插件]
order: 6.1
---

## 引入外部说明 {#partial}

把单独一行的 `{{release-note}}` 替换为 `docs/.partials/release.md` 的内容：

~~~js
import { readFile } from 'node:fs/promises'
import path from 'node:path'

export default {
  name: 'release-note',
  async transform(source, ctx) {
    if (!source.includes('{{release-note}}')) return
    const file = path.join(ctx.srcDir, '.partials', 'release.md')
    ctx.addWatchFile(file)
    const note = await readFile(file, 'utf8')
    return source.replace(/^\{\{release-note\}\}$/gm, () => note.trimEnd())
  }
}
~~~

在正文单独写一行 `{{release-note}}`，说明文件的内容就会嵌入该位置。说明文件缺失或读取失败时，构建中止并显示文章路径；开发服务会监听登记的文件，修改说明后自动重建。占位符只匹配整行，正文中同名的行内文字不会替换，而代码围栏里的整行仍会命中，见[改写源文与页面字段](plugin-source.md)中的说明。

## 用数据文件生成表格 {#data-table}

维护 `.data/components.json`，在 Markdown 中单独写一行 `{{components}}`：

~~~json
[
  { "name": "MicaButton", "since": "0.1.0" },
  { "name": "MicaDialog", "since": "0.2.0" }
]
~~~

~~~js
import { readFile } from 'node:fs/promises'
import path from 'node:path'

const cell = value => String(value).replaceAll('|', '\\|').replaceAll('\n', ' ')

export default {
  name: 'component-table',
  async transform(source, ctx) {
    if (!source.includes('{{components}}')) return
    const file = path.join(ctx.srcDir, '.data', 'components.json')
    ctx.addWatchFile(file)
    const list = JSON.parse(await readFile(file, 'utf8'))
    const rows = list.map(item => `| ${cell(item.name)} | ${cell(item.since)} |`).join('\n')
    const table = '| 组件 | 起始版本 |\n| --- | --- |\n' + rows
    return source.replace(/^\{\{components\}\}$/gm, () => table)
  }
}
~~~

表格单元格里的竖线和换行会破坏 Markdown 表格结构，所以先用 `cell` 处理；替换时传入函数，避免数据里的 `$&` 被当作替换模式。`.data/` 以点开头，构建器不会把它当作文档或静态资源发布。

## 按目录自动分组与打标签

把 `docs/guide/` 下的文章默认放进「指南」分组并补充标签，作者已经写了的 `group` 保持不变：

~~~js
import path from 'node:path'

export default {
  name: 'folder-meta',
  frontmatter(meta, { file, scope }) {
    if (meta.group) return
    const folder = path.relative(scope.dir, file).split(path.sep)[0]
    const groups = { guide: '指南', components: '组件' }
    if (!groups[folder]) return
    const tags = [meta.tags ?? meta.tag ?? []].flat()
    return {
      group: groups[folder],
      tags: [...new Set([...tags, folder])]
    }
  }
}
~~~

用 `scope.dir` 而不是 `srcDir` 计算相对路径，在多语言或历史版本目录中也能得到 `guide`、`components` 这样的第一层目录名。特殊页位于内容目录之外，相对路径以 `..` 开头，不会命中映射表。

## 在构建时提示待办内容

下面的插件不修改源文，只在终端报告遗留标记，适合发布前检查：

~~~js
export default {
  name: 'todo-check',
  transform(source, ctx) {
    for (const match of source.matchAll(/^\s*(TODO|FIXME):.*$/gm)) {
      console.warn('[' + ctx.file + '] ' + match[0].trim())
    }
  }
}
~~~

`transform` 没有返回值，因此源文保持不变。`console.warn` 输出到构建终端，不会写入页面；需要让构建失败时改为 `throw Error(...)`，错误信息会带上源文件名。若只想检查正文而不希望代码示例中的 `TODO` 误报，改成 `markdown` 规则遍历文本 token。

## 更多实现

- 行内短码、自定义容器和渲染函数：[自定义 Markdown 规则](plugin-markdown.md)
- 按语言补默认状态、读取片段：[插件 API](plugin-api.md)
- 验证产物和错误定位：[调试与分发](plugin-debug.md)
