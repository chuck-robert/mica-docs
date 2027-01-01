---
title: 改写源文与页面字段
description: 用 transform 在解析前替换内容，用 frontmatter 补全标题、分组、标签和日期，并登记开发监听。
group: 插件
tags: [插件]
order: 6
---

## 两个钩子的区别

| 钩子 | 输入 | 时机 | 用途 |
| --- | --- | --- | --- |
| `transform(source, ctx)` | 完整文件字符串，含 YAML frontmatter | 解析 frontmatter 之前 | 替换占位符、注入外部片段 |
| `frontmatter(meta, ctx)` | 已解析字段的浅副本 | 解析 YAML 后、生成路由和页面元数据前 | 补默认值、覆盖字段、派生标签 |

两个钩子都按插件顺序依次执行，都可以写成 `async` 函数。返回 `undefined` 或 `null` 表示不修改；返回其他类型会中止构建并提示钩子名称。所有插件的 `transform` 都先于任何插件的 `frontmatter`。

## 用 transform 替换内容

`transform` 看到的是原始文本，`---` 分隔的 YAML 也还没解析，所以占位符可以出现在正文或字段中。用 `^...$` 配合 `m` 标志只匹配单独一行：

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

注意：

- 原始文本包含代码围栏，围栏中的占位符同样会被替换。需要避开代码和引文时，把逻辑放进 [Markdown 规则](plugin-markdown.md)的 token 规则。
- 用函数形式的 `replace` 回调返回内容，避免替换文本中的 `$&`、`$1` 被当成模式。
- 一次替换只对当前源文生效；其他页面需要各自的占位符，或把逻辑放进 `markdown` 钩子统一处理。

完整配方见[实用配方](plugin-recipes.md#partial)。

## 用 frontmatter 补全字段

`frontmatter` 收到的参数是当前字段的浅副本。直接改形参不会写回页面，需要返回一个对象：

~~~js
import path from 'node:path'

export default {
  name: 'by-folder',
  frontmatter(meta, { file, scope }) {
    const folder = path.relative(scope.dir, file).split(path.sep)[0]
    if (folder !== 'guide') return
    const tags = [meta.tags ?? meta.tag ?? []].flat()
    return {
      tags: [...new Set([...tags, '指南'])],
      order: meta.order ?? 50
    }
  }
}
~~~

合并规则是 `Object.assign(meta, 返回值)`：返回的顶层字段覆盖原值，嵌套对象整体替换，不会深度合并。钩子执行时 `meta` 只包含 YAML 内容；标题缺省值、分类首页处理、标签去重和页面排序都在其后完成，因此这里设置 `title`、`description`、`group`、`order`、`tags`、`type`、`icon`、`cover`、`showSource`、`status` 等字段会生效。

建议写成“作者有值就保留”的形式，例如 `meta.status === undefined` 才补默认值，或 `meta.order ?? 50`，这样作者仍可在自己的页面里覆盖。

### 常用的派生字段

| 字段 | 说明 | 示例值 |
| --- | --- | --- |
| `title`、`description` | 页面标题与摘要 | 字符串 |
| `group`、`order` | 侧栏分组与顺序 | `'指南'`、`10` |
| `tags` | 字符串或字符串数组，构建时去重 | `['指南']` |
| `type` | 设为 `category` 时作为分类首页 | `'category'` |
| `status`、`statusVariant` | 页首状态徽标 | `'Reviewed'`、`'success'` |
| `showSource` | 是否公开 Markdown 原文 | `true` |
| `cover`、`icon`、`iconColor` | 封面、图标与颜色 | `'/covers/x.svg'`、`'i-gear'`、`'random'` |
| `updatedAt` | 最后更新时间，需为有效日期 | `'2026-12-20'` |
| `command` | 首页按钮显示的命令 | `'npm run docs:dev'` |

`updatedAt` 设置后优先于 Git 提交时间和文件修改时间；日期无法解析时构建报错 `无效的 updatedAt 日期`。首页 `index.md` 的 `title`、`description` 和 `command` 也会成为首页字段；如果 `.config/home.md` 设置了站点区域，区域配置优先。

## 读取外部文件并保持开发刷新

在钩子里读取文件时使用绝对路径。`ctx.srcDir` 是文档根目录，`ctx.file` 是当前文件；相对路径用 `path.resolve(path.dirname(ctx.file), name)` 计算。每次读取都调用 `ctx.addWatchFile(file)`，开发服务会在外部文件变化时重新构建。把数据文件放进 `srcDir` 内的点目录（如 `.data/`、`.partials/`），它们不会被当成文章发布，也不会进入导航和搜索。

读取失败时最好补充说明：

~~~js
try {
  const note = await readFile(file, 'utf8')
} catch (error) {
  throw Error('读取发布说明失败：' + file + '（' + error.message + '）')
}
~~~

构建器会自动在页面错误前加上源文件名，不必重复写 `ctx.file`。

## 特殊页面

主题提供的特殊页（`theme/pages/`、`srcDir/_pages`、`srcDir/.pages`）同样会经过 `transform` 与 `frontmatter`。需要只处理普通文章时，按 `ctx.file` 判断目录，或限制 `ctx.scope.locale`、`ctx.scope.edition`。`.config/` 中的区域文件不经过这两个钩子，只经过 Markdown 规则。

## 下一步

- 查看完整场景：[实用配方](plugin-recipes.md)
- 查看钩子参数与错误格式：[插件 API](plugin-api.md)
- 在 Markdown 层做处理：[自定义 Markdown 规则](plugin-markdown.md)
