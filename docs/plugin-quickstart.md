---
title: 第一个插件
description: 在项目里创建插件目录，让正文中的短码变成键帽，并分别验证段落、行内代码和代码围栏。
group: 插件
tags: [插件]
order: 5.7
---

## 准备一个能运行的项目

需要 Node.js 22.12 或更高版本。先完成[快速开始](quick-start.md)的初始化，并让开发服务正常运行。没有现成项目时，在空目录执行；向导第一项语言询问中输入 `2` 选择简体中文，其余直接回车使用默认值：

~~~sh
npx @stearsoft/mica-docs init my-docs
cd my-docs
npm install
npm run docs:dev
~~~

打开终端打印的地址。后面每一步保存文件后，开发服务都会自动重建；终端显示「已更新」即表示重建完成。

## 创建插件文件

在文档根目录（默认 `docs/`）新建 `.plugins/reading-key.mjs`，写入下面的内容。这也是本站正在使用的插件：

~~~js
export default {
  name: 'reading-key',
  markdown(md) {
    md.inline.ruler.before('text', 'reading-key', (state, silent) => {
      const match = /^:key\[([^\]\n]+)\]/.exec(state.src.slice(state.pos))
      if (!match) return false
      if (!silent) {
        const token = state.push('reading_key', 'kbd', 0)
        token.content = match[1]
      }
      state.pos += match[0].length
      return true
    })
    md.renderer.rules.reading_key = (tokens, index) =>
      '<kbd>' + md.utils.escapeHtml(tokens[index].content) + '</kbd>'
  }
}
~~~

`markdown(md)` 在每次构建开始时调用一次，`md` 是配置好的 Markdown-it 实例。行内规则在普通文本之前检查 `:key[...]`；渲染函数输出 `<kbd>` 并转义内容。规则的具体写法见[自定义 Markdown 规则](plugin-markdown.md)。

## 写一页测试内容

新建 `docs/keys.md`，同时放入三种位置：

~~~~md
---
title: 快捷键
group: 入门
---

在正文输入 :key[Ctrl]，行内代码 `:key[Ctrl]` 保持原文，代码围栏里也保持原文：

```md
:key[Enter]
```
~~~~

打开开发服务地址中的 `/keys.html`，页面上应出现键帽，而另外两处仍是等宽字体的原文。开发服务只重新构建临时目录；要在磁盘上检查结果，运行 `npm run docs:build` 后打开 `dist/keys.html`，在生成的 HTML 中查找：

| 位置 | 期望结果 |
| --- | --- |
| 普通段落 | 出现 `<kbd>Ctrl</kbd>` |
| 行内代码 | 出现 `<code>:key[Ctrl]</code>`，没有键帽元素 |
| 代码围栏 | `:key[Enter]` 仍在 `<code>` 或高亮后的代码块中，没有键帽元素 |

同时确认 `dist/` 中没有 `keys.md` 和 `.plugins`：插件只在构建时执行，不会被发布，也不会进入导航、搜索索引或 RSS。

## 修改并观察刷新

把渲染函数中的 `<kbd>` 改成 `<kbd class="shortcut">`，保存文件。开发服务会重新加载插件并重建所有页面，若浏览器没有自动刷新，手动刷新 `/keys.html`。删除围栏中的反引号或换掉短码前缀，再观察哪几处发生了变化，可以验证规则只作用在对应的 token 上。

## 常见问题

| 现象 | 原因与处理 |
| --- | --- |
| 键帽完全没出现 | 文件不在 `srcDir/.plugins/` 第一层、文件名以点开头、扩展名不是 `.js`/`.mjs`，或没有默认导出对象 |
| 只有段落生效、代码也被渲染 | 规则没有正确注册或把 `silent` 当成文本处理；对照上面三个位置逐一检查 |
| 修改插件后页面没有更新 | 确认正在运行 `npm run docs:dev`；`npm run docs:build` 只构建一次，需要手动重跑 |
| 报错 `xxx.markdown 需要是函数` | 导出对象的字段拼写或类型错误，见[调试与分发](plugin-debug.md#errors) |
| 报错 `xxx.transform 必须返回字符串` | `transform` 返回了字符串以外的值；不需要修改时返回 `undefined`，异步时用 `async` 函数 |

## 接下来

- 想了解插件的加载顺序、作用范围与限制：[认识插件](plugin-overview.md)
- 想一次查全三个钩子的参数和上下文：[插件 API](plugin-api.md)
- 想换成读取外部文件或补全 frontmatter：[改写源文与页面字段](plugin-source.md)
