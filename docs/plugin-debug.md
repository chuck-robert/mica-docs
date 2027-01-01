---
title: 调试与分发
description: 用最小样例验证插件、读懂构建报错、检查监听与产物，并把插件交给其他项目复用。
group: 插件
tags: [插件]
order: 6.2
---

## 用最小样例验证

新建一个测试页，同时覆盖普通段落、行内代码和代码围栏：

~~~~md
---
title: 插件验证
group: 测试
---

段落中的 :key[Ctrl] 应变成键帽。行内代码 `:key[Ctrl]` 保持原文。

```md
:key[Enter]
```
~~~~

运行 `npm run docs:build`，打开 `dist/plugin-test.html`（文件名对应源文件）检查三处结果；再用 `npm run docs:dev` 确认保存后自动更新。`dev` 的产物写入系统临时目录，不会覆盖 `dist`；要核对最终文件，用 `build` 构建后运行 `npm run docs:preview` 检查静态地址与刷新。

## 验证顺序与异步

- 在 `docs/.plugins/` 放 `10-first.mjs` 与 `20-second.mjs`，分别把 `A` 换成 `B`、把 `B` 换成 `C`；文章里写 `A`，结果应为 `C`。调换文件名前缀后结果会变成 `B`，说明顺序由插件顺序决定。
- 给 `transform` 或 `frontmatter` 加 `async` 和 `await`，确认构建等待结果。`markdown` 钩子不会等待 Promise，不要在其中使用 `await`。
- 同时在 `plugins` 配置中写 `'./docs/.plugins/10-first.mjs'` 并保留目录中的同名文件，确认变换只执行一次。
- 用 `console.warn` 输出调试信息，它显示在构建终端，不会写入页面。

## 读懂错误信息 {#errors}

| 信息 | 含义 | 处理 |
| --- | --- | --- |
| `插件需要默认导出对象：<路径>` | 文件没有默认导出，或导出的是数组、函数等 | 使用 `export default {}` |
| `名称.markdown 需要是函数` | 钩子字段存在但不是函数 | 检查拼写与导出类型 |
| `名称.transform 必须返回字符串` | `transform` 返回了字符串以外的值 | 无需修改时返回 `undefined`，否则返回字符串 |
| `名称.frontmatter 必须返回对象` | `frontmatter` 返回了数组、字符串等 | 返回字段对象或 `undefined` |
| `guide/button.md — <原因>` | 处理该页面时钩子或 Markdown 规则抛错 | 根据源文件名和原因定位 |
| `无效的 updatedAt 日期 <值>` | `frontmatter` 写的日期无法解析 | 使用 `2026-12-20` 或 ISO 字符串 |

没有提供 `name` 时，错误信息中的名称显示为 `plugin`。插件加载和校验错误发生在处理页面前，不带页面路径前缀；页面处理错误会带源文件相对路径。钩子抛出的异常信息由作者决定，建议包含占位符、行号或外部文件路径。任一错误都会中止本次构建，上一次成功构建的 `dist` 保持原样。

## 检查产物和监听

- 插件文件不应出现在 `dist`、`sitemap.xml`、`rss.xml` 或搜索索引中；用 `<<<` 引用插件源码只影响文档展示，被引用的文件也不会被当成文章。
- 修改由 `ctx.addWatchFile` 登记的外部文件时，开发服务应自动重建；没有触发时，确认登记的是绝对路径且文件确实存在。
- 修改 `.plugins/` 中的文件、`mica.config.mjs` 或登记的外部文件都会触发重建；编辑插件后没有变化时，检查文件名是否以点开头、是否放在子目录，以及是否由 `mica.config.mjs` 直接 import。
- 通过 `mica.config.mjs` 直接导入的对象会复用模块缓存，修改后需要重启 `npm run docs:dev`；交给配置的字符串路径和 `.plugins` 文件会按修改时间重新导入。

## 分享与分发

项目自用放 `srcDir/.plugins/` 即可。需要多个站点复用时，把插件做成 ESM 包并导出默认对象，然后在配置中引入：

~~~js
import kbd from 'mica-plugin-kbd'

export default {
  plugins: [
    kbd,
    './build/release-note.mjs'
  ]
}
~~~

字符串条目相对于项目根解析，适合引用项目其他目录中的插件文件。插件包只需要让入口文件默认导出对象，例如：

~~~json
{
  "name": "mica-plugin-kbd",
  "type": "module",
  "exports": "./index.js"
}
~~~

本地共享时先在插件包目录执行 `npm pack`，再到目标项目执行 `npm install /path/to/mica-plugin-kbd-1.0.0.tgz`。注意：

- 第三方插件以构建进程的权限执行，会读取构建机上的文件；安装前审阅源码并固定版本。
- 插件的 Markdown 规则会影响全部文章和区域正文，改动语法后重新检查示例、特殊页与安全转义。
- 需要浏览器交互时，插件应与区域脚本或主题配合；插件本身不会被发布到浏览器，见[区域配置](regions.md#lifecycle)。

## 继续阅读

- 查钩子参数与上下文：[插件 API](plugin-api.md)
- 第一次编写：[第一个插件](plugin-quickstart.md)
- 更多实现：[实用配方](plugin-recipes.md)
