---
title: Markdown 扩展
showSource: true
group: 写作
tags: [Markdown, 示例]
---
# Markdown 扩展

[[toc]]

这篇文章可以从文末打开 Markdown 原文。试着切换代码组的两个文件，比较行号、聚焦和诊断标记，再查看源文件中对应的围栏。

## 导航与排版 {#navigation}

用 `{#navigation}` 为标题指定稳定地址。站内支持[相对路径](./quick-start.md)、[页内锚点](#code)和[外部链接](https://vitepress.dev/zh/guide/markdown)。文件开头的 YAML 设置标题、描述和标签。

| 表达式 | 含义 |
| :-- | --: |
| $x^2$ | 平方 |
| :sparkles: | Emoji |

## 提示与原始内容

> [!IMPORTANT]
> 更新公开链接前，请保留标题锚点。

GitHub 警报支持 NOTE、TIP、IMPORTANT、WARNING 和 CAUTION。容器使用 `::: info`、`tip`、`important`、`warning`、`danger` 和 `details`，类型后面可填写标题。

::: details 构建时发生什么？
代码和数学公式随静态页面一起生成。
:::

::: raw
<kbd>Ctrl</kbd> + <kbd>K</kbd>
:::

## 代码标注 {#code}

::: code-group

~~~js{1}:line-numbers=10 [高亮与差异]
const title = 'Mica'
const mode = 'old' // [!code --]
const mode = 'new' // [!code ++]
~~~

~~~ts [聚焦与诊断]
const ready = true // [!code focus]
const retries = 2 // [!code warning]
throw Error('示例') // [!code error]
~~~

:::

`{1,3-5}` 或注释 `[!code highlight]` 标记行。使用 `[!code focus:3]` 连续聚焦三行。全局用 `markdown.lineNumbers` 设置行号，代码围栏可以加 `:no-line-numbers` 单独关闭。

## 引用文件

下面这个示例从文件的 greet 区域读取，文件名、语言、行号和高亮范围都可以覆盖。

<<< @/.partials/sample.js#greet{2 js:line-numbers} [问候函数]

将只供引用的文件放在 `docs/.partials/`，即可避免片段自身出现在菜单和搜索中。区域名拼写错误会中止构建，先核对代码里的 region 与 endregion 是否成对。

Markdown 片段用 `<!--@include: ./parts/intro.md-->` 引入，文件名后可以加 `{3,}`、`{,10}` 或 `{3,10}` 筛选行。嵌套引用按所在文件解析。

## 渲染设置

~~~js
export default {
  markdown: {
    math: true,
    image: { lazyLoad: true },
    toc: { level: [2, 3] },
    anchor: { slugify: title => title.toLowerCase().replaceAll(' ', '-') },
    lineNumbers: false
  }
}
~~~

[Markdown 扩展参考](https://vitepress.dev/zh/guide/markdown)
