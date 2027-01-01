---
title: 首页、页头与菜单
description: 五个 Markdown 系统文件分别负责哪里、支持哪些字段，以及怎样给一个区域添加可清理的动画。
group: 站点设置
tags: [站点设置]
---

## 配置写在哪里

在文档根目录创建 `.config/`。下面五个文件按需提供，站点直接读取它们；初始化模板已经附有示例。目录名开头的点表示它参与构建，但不会成为文章或静态资源。自定义 `srcDir` 时，同样的目录结构放在新的文档根下。

| 文件 | frontmatter 字段 | Markdown 正文 |
| --- | --- | --- |
| `home.md` | `title`、`description`、`command` | 首页主视觉下方的文章块，支持示例和图库 |
| `header.md` | `brand` 修改首页品牌文字，`onDocs: true` 在文章页头也显示正文 | 顶部导航链接 |
| `footer.md` | `onDocs: true` 在文章末尾也显示 | 页脚链接、版权说明或订阅入口 |
| `menu.md` | `mergeMenus`（默认 `false`）和 `items` | 工具菜单中的补充文字与链接 |
| `404.md` | `title`、`label`、`search`、`empty`、`back` | 标题下方的找回说明 |

## 调整首页与页脚

在 `home.md` 只填想覆盖的字段。首页先读取站点默认值，再读取 `docs/index.md`，最后应用区域配置。区域正文留空时继续使用 `index.md` 的正文，因此可以只修改按钮上的命令而保留介绍。「简单，但不简陋」是 `docs/index.md` 中的普通二级标题。标题下的四冒号 cards 容器排列卡片，每个三冒号 card 容器对应一张。编辑 card 行后的标题及下方正文，或增删整个容器即可。手册首页在 `introduction.md`。

~~~md
---
command: npm run dev
---

## 本周更新
从[更新指南](/quick-start.md)开始。
~~~

页头、页脚和 404 的正文使用 Markdown-it 渲染。站内文章可以直接写 `[指南](/quick-start.md)`，构建会处理子路径。首页页头和页脚提供内置回退内容。

## 创建多级菜单

将以下内容写入 `menu.md`。每个叶节点提供可读的 `label` 和 `href`。分组节点用 `children` 嵌套同样的结构。本地菜单地址填写输出路径；正文链接也可以使用 Markdown 源路径。

~~~yaml
---
items:
  - label: 作者工具
    children:
      - { label: 插件接口, href: /plugin-api.html }
      - { label: 查看首页, href: / }
---
~~~

`mergeMenus` 默认为 `false`：文章页顶部直接显示主题切换按钮，点击即可在跟随系统、浅色和深色之间循环；语言、版本和这里的菜单项放在单独的工具菜单中。在 `menu.md` 的 frontmatter 或 `mica.config.mjs` 中设置 `mergeMenus: true`，它们会合并进同一个右上角菜单，此时主题从下拉菜单中选择。

## 根据构建环境计算字段

在任何区域文件中添加一个顶层 `js mica:config` 围栏。默认导出的函数在 Node.js 构建阶段执行，可异步返回一个对象，返回字段覆盖本文件的 YAML。下面的代码可放在 `header.md` 中，为预览站切换品牌文字：

~~~~md
```js mica:config
export default function ({ title, options }) {
  return { brand: process.env.DOCS_PREVIEW ? title + ' · 预览' : (options.brand || title) }
}
```
~~~~

参数还包括 `name`、`file`、`srcDir`、`base` 和 `addWatchFile(path)`。读取其他文件时，用 `node:fs/promises` 和绝对路径；相对监听路径以区域文件所在目录为准。只返回供读者看到的可序列化字段。构建钩子的代码不会作为浏览器增强模块发布。

## 增强一个区域 {#lifecycle}

在五个文件的任意一个中添加一个顶层 `js mica:mount` 围栏，默认导出挂载函数。普通 JS 围栏只展示代码。增强模块随客户端构建，无需在 HTML 里写脚本标签。

~~~~md
```js mica:mount
export default function ({ el, site, name, options }) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const animation = el.animate(
    [{ transform: 'translateY(4px)', opacity: 0.7 }, { transform: 'none', opacity: 1 }],
    { duration: 180, easing: 'ease-out' }
  )
  return () => animation.cancel()
}
```
~~~~

`el` 是本次挂载的 DOM 元素，`name` 是区域名，`site.base` 是部署前缀，`options` 包含区域配置字段。一个页面可能挂载桌面与手机两个菜单，查询子节点时以 `el` 为起点。返回的同步清理函数在卸载前执行，适合移除事件监听器、计时器和动画。读者禁用 JavaScript 时仍可阅读构建好的内容。

## 验证修改

运行开发服务后依次访问首页、一篇文档和任意失效地址。检查页头链接、手机菜单和 404 搜索框。修改 `.config` 会触发重建和页面刷新。构建后检查 `dist`，公开的是渲染内容及需要执行的客户端代码。
