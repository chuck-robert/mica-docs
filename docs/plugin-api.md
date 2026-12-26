---
title: 插件 API
description: 从一个能运行的键帽短码开始，逐步了解插件发现、调用顺序、参数和错误定位。
group: 站点设置
tags: [站点设置]
---

## 先运行一个插件

本站的 :key[Ctrl] + :key[K] 由 `docs/.plugins/reading-key.mjs` 渲染。在普通段落输入 `:key[Ctrl]` 会得到键帽，在代码围栏里输入相同文字会保留原文。下面直接引入本站正在执行的实现，可以复制到自己的项目。

<<< @/.plugins/reading-key.mjs

## 文件发现和顺序

在当前项目的 `srcDir/.plugins/` 创建 ES 模块，推荐 `.mjs`。构建器自动加载该目录第一层的 `.js` 和 `.mjs`，跳过以点开头的辅助文件。默认导出一个对象。可以用 `10-terms.mjs`、`20-shortcuts.mjs` 控制字典顺序。旧配置中的 `plugins` 先执行，重复指定同一个文件路径只加载一次。

| 钩子 | 参数 | 返回值与调用时机 |
| --- | --- | --- |
| `markdown(md, config)` | Markdown-it 实例、解析后的站点配置 | 每次构建注册一次规则；同步执行 |
| `transform(source, ctx)` | 含 YAML 的完整文件字符串、文件上下文 | 可异步返回新字符串；解析 frontmatter 前执行 |
| `frontmatter(meta, ctx)` | 当前页字段的浅副本、同一文件上下文 | 可异步返回要合并的对象；解析 YAML 后、生成路由元数据前执行 |

多个插件共用同一个解析器。先依次运行所有 `transform`，再依次运行所有 `frontmatter`。返回 `undefined` 或 `null` 会保留上一步结果。抛出的异常会中止这次构建，文档转换失败会带上出错文件名。前一次成功发布的输出仍可预览。

## 文件上下文

| 字段 | 值 |
| --- | --- |
| `file` | 当前文档的绝对源路径，也适用于主题提供的特殊页 |
| `srcDir` | 文档根目录的绝对路径 |
| `scope.locale`、`scope.edition` | 当前语言及版本 ID |
| `scope.dir`、`scope.prefix` | 该组合的内容根目录及输出前缀，例如 `en/` |
| `addWatchFile(path)` | 把外部输入加入开发监听；相对路径以当前文档目录为准 |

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

## 从外部文件取得内容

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

`transform` 收到的是原始文本，围栏里的占位符也可能匹配。如果规则需要区分代码、引文和正文，使用上面的 Markdown-it token 示例。渲染用户输入时用 `md.utils.escapeHtml` 转义文本。开发工具可通过 `state.env.frontmatter`、`state.env.file` 和 `state.env.scope` 读取解析上下文。

## 构建与浏览器的分工

这些钩子运行在 Node.js，可以读取本地文件。要对读者的点击或动画作出反应，请使用[区域脚本](regions.md#lifecycle)。测试插件时，分别放置一个普通段落、一个行内代码和一个围栏，再用 `mica-docs build` 检查生成 HTML。插件文件本身不会出现在输出、导航、搜索或 RSS 中。
