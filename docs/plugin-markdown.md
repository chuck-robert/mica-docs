---
title: 自定义 Markdown 规则
description: 在 markdown(md, config) 中注册行内短码、容器、核心规则和渲染函数，并避开代码区域与转义问题。
group: 插件
tags: [插件]
order: 5.9
---

## markdown 钩子拿到什么

`markdown(md, config)` 在创建解析器时调用一次。`md` 是配置完成的 Markdown-it 实例，已经启用内置容器（`info`、`tip`、`danger`、`details`、`code-group`、`cards`、`demo`、`api` 等）、GitHub 警报、任务列表、公式、标题锚点和图片处理；`config` 是解析后的站点配置，包含 `srcDir`、`site`、`base` 和 `markdown` 选项。钩子是同步的，每次构建只执行一次，注册的规则作用于本次构建的全部页面和区域正文。

调用顺序如下：

1. 按 `config.markdown` 创建 Markdown-it，启用内置插件。
2. 执行 `config.markdown.config(md)` 与 `config.extendMarkdown(md)`。
3. 按插件顺序调用 `markdown(md, config)`。

因此后注册的渲染函数会覆盖先注册的同名规则；需要保留内置输出时，先保存原函数再调用。

## 行内短码

本站的键帽就是一个行内规则：在 `text` 规则前注册，命中 `:key[...]` 时推入一个 `kbd` token 并推进游标。`silent` 为真时只报告“这里可以匹配”，不要创建 token。

<<< @/.plugins/reading-key.mjs

逐个要点：

- `state.src.slice(state.pos)` 从当前位置开始匹配，没有命中就返回 `false`，不要移动 `state.pos`。
- 正则使用 `^` 锚定当前位置；命中后 `state.pos += match[0].length` 一次推进到匹配末尾。
- `state.push(type, tag, 0)` 创建一个行内 token，`content` 放原始文本，`tag` 是渲染时使用的标签名。
- 渲染函数中先用 `md.utils.escapeHtml` 转义作者或数据中的内容，再拼接 HTML。
- 行内代码和代码围栏由 Markdown-it 拆成独立的 token，规则不会在反引号内部再次匹配，所以示例中的短码保持原文。

## 块级规则与容器

单行块级语法注册一个块级规则即可。下面的规则把独占一行的 `!! 文本` 渲染成徽标：

~~~js
export default {
  name: 'badge',
  markdown(md) {
    md.block.ruler.before('paragraph', 'badge', (state, startLine, endLine, silent) => {
      const start = state.bMarks[startLine] + state.tShift[startLine]
      const max = state.eMarks[startLine]
      const match = /^!!\s+(.+)$/.exec(state.src.slice(start, max))
      if (!match) return false
      if (silent) return true
      const token = state.push('badge', 'span', 0)
      token.content = match[1]
      token.markup = '!!'
      state.line = startLine + 1
      return true
    })
    md.renderer.rules.badge = (tokens, index) =>
      '<span class="badge">' + md.utils.escapeHtml(tokens[index].content) + '</span>'
  }
}
~~~

`state.bMarks[startLine]` 与 `state.tShift[startLine]` 定位行首缩进后的位置，`state.eMarks` 是行尾。`silent` 为真时只报告是否匹配；命中后创建 block token 并用 `state.line` 告诉解析器下一行从哪开始。未命中时返回 `false`，不要改动 `state.line`。

需要包裹多行内容并继续按 Markdown 解析时，复用 `markdown-it-container` 注册一个容器：

~~~js
import container from 'markdown-it-container'

export default {
  name: 'note',
  markdown(md) {
    md.use(container, 'note')
  }
}
~~~

正文中 `::: note 标题` 到闭合 `:::` 之间的内容会渲染成 `<div class="note">`，块内继续按 Markdown 解析。`markdown-it-container` 是 mica-docs 的依赖；如果项目无法从插件文件解析这个包，先在项目中安装兼容版本。内置容器的名称已被占用，新容器请使用自己的名称。容器规则注册在 `fence` 之前，因此 `::: code-group` 内嵌套的代码围栏可以正常解析。

## 核心规则：处理解析后的 token

只修改属性或补充信息时，用 `md.core.ruler.push(名称, 规则)` 遍历 `state.tokens`，不要重写块级解析。下面的规则给站内链接加上 `data-internal` 属性：

~~~js
export default {
  name: 'mark-internal',
  markdown(md) {
    md.core.ruler.push('mark-internal', state => {
      for (const token of state.tokens) {
        for (const child of token.children || []) {
          if (child.type !== 'link_open') continue
          const href = child.attrGet('href') || ''
          if (!/^(?:[a-z][\w+.-]*:|\/\/)/i.test(href)) {
            child.attrSet('data-internal', '')
          }
        }
      }
    })
  }
}
~~~

这条规则在 mica 内置核心规则之后执行，读到的 `href` 已经转换成带 `base` 前缀的站内地址，`state.env.headings` 也已填充。常用操作：

| 操作 | 方法 |
| --- | --- |
| 遍历块级 token | `state.tokens` |
| 遍历行内 token | `token.children` |
| 读取属性 | `token.attrGet('href')` |
| 设置属性 | `token.attrSet('data-internal', '')` |
| 读取页面字段 | `state.env.frontmatter` |
| 读取当前来源与语言 | `state.env.file`、`state.env.scope` |
| 转义文本 | `md.utils.escapeHtml(text)` |

区域正文也会经过插件核心规则：此时 `state.env.file` 是 `header.md`、`footer.md` 等区域名，`state.env.scope` 是默认组合。需要只处理文章时，先按这些字段判断。

## 渲染函数

只改变某类 token 的输出时，覆盖 `md.renderer.rules`。例如把分隔线换成带类名的元素：

~~~js
export default {
  name: 'rule-style',
  markdown(md) {
    const original = md.renderer.rules.hr
    md.renderer.rules.hr = (tokens, index, options, env, self) => {
      // 需要保留内置输出时调用原函数
      // return original(tokens, index, options, env, self)
      return '<hr class="section-rule">'
    }
  }
}
~~~

渲染函数的参数依次是 `tokens`、当前 `index`、Markdown-it 选项、`env`（含页面字段）和渲染器 `self`。`self.renderToken` 渲染普通标签，`self.renderInline` 渲染行内子内容。覆盖规则时不要吞掉当前 `index` 对应的 token，否则后续输出会错位。

## 调试与限制

- 先用最小输入验证：同一个短码放进普通段落、行内代码和代码围栏。三类位置应分别得到渲染结果、原文、原文。
- 规则中不要依赖 `state.pos` 的旧值；命中后一次推进游标并返回 `true`，未命中返回 `false`。
- 规则抛错会中止构建，错误信息前会带有当前源文件名。把占位符或匹配文本写进错误信息，方便定位。
- 浏览器端的交互（点击复制、动画）不要写进 `markdown` 钩子，改用[区域脚本](regions.md#lifecycle)。
- 内置容器和扩展语法见 [Markdown 扩展](markdown-extensions.md)；token 类型和状态字段可参考 Markdown-it 文档。
