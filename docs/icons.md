---
tags: [富文本]
title: Mica 图标目录
description: 按原名查找图标，将右侧短码复制到 Markdown 正文。
group: 编写文档
iconColor: random
icon: i-grid
order: 4
---

## 在文章与控件中选择图标

先在本页查找名称，再复制右列短码。例如在说明文字中写 `:icon[i-search] 搜索`，等价于 :icon[i-search] 搜索。行内代码中的短码会原样显示。两个系列的前缀属于图标名称，复制时请同时保留。

| 使用位置 | 示例 |
| --- | --- |
| 站点配置默认图标 | `icon: i-search` 或 `icon: '/icons/search.svg'` |
| Markdown 正文 | `:icon[i-search]{color="#4263eb"}` |
| 文章 frontmatter | `icon: i-search` 与 `iconColor: '#4263eb'` |
| Vue 示例 | 从 `@stearsoft/mica-ui` 导入 `MicaIcon` 并传入 `name="i-search"` |

图标旁应提供可理解的操作名称。只有图标的按钮需要设置 `aria-label`；正文图标可搭配文字。下面的表也是实际渲染预览。

## 站点默认图标

在 `mica.config.mjs` 中设置 `icon`，可以为没有在 frontmatter 写 `icon` 的页面指定默认图标；省略时使用内置的 `i-layers`：

~~~js
export default {
  icon: 'i-gear'
}
~~~

也可以指定图片路径或远程地址。图片放在 `public/` 下，路径从站点根引用：

~~~js
export default {
  icon: '/icons/book.svg'
}
~~~

图片会按 `base` 解析，在侧栏和搜索结果中显示为图片；页面自己的 frontmatter `icon` 优先于站点配置。使用图片路径作为 `icon` 且未设置 `logo` 时，站点标志和浏览器标签页图标也会回退到这张图片，`sidebarBrand.icon` 仍可单独覆盖标志。正文的 `:icon[...]` 短码仍只接受内置名称，自定义图片可使用 `:sticker[...]` 或原始 HTML。

## i- 系列

| 图标 | Markdown |
| --- | --- |
| :icon[i-grid] | `:icon[i-grid]` |
| :icon[i-menu] | `:icon[i-menu]` |
| :icon[i-search] | `:icon[i-search]` |
| :icon[i-close] | `:icon[i-close]` |
| :icon[i-win-close] | `:icon[i-win-close]` |
| :icon[i-chevron-right] | `:icon[i-chevron-right]` |
| :icon[i-chevron-down] | `:icon[i-chevron-down]` |
| :icon[i-arrow-right] | `:icon[i-arrow-right]` |
| :icon[i-check] | `:icon[i-check]` |
| :icon[i-info] | `:icon[i-info]` |
| :icon[i-check-circle] | `:icon[i-check-circle]` |
| :icon[i-alert-triangle] | `:icon[i-alert-triangle]` |
| :icon[i-x-circle] | `:icon[i-x-circle]` |
| :icon[i-sparkles] | `:icon[i-sparkles]` |
| :icon[i-layers] | `:icon[i-layers]` |
| :icon[i-button] | `:icon[i-button]` |
| :icon[i-input] | `:icon[i-input]` |
| :icon[i-type] | `:icon[i-type]` |
| :icon[i-route] | `:icon[i-route]` |
| :icon[i-tabs] | `:icon[i-tabs]` |
| :icon[i-panel-left] | `:icon[i-panel-left]` |
| :icon[i-panel-right] | `:icon[i-panel-right]` |
| :icon[i-toggle] | `:icon[i-toggle]` |
| :icon[i-progress] | `:icon[i-progress]` |
| :icon[i-sliders] | `:icon[i-sliders]` |
| :icon[i-slider] | `:icon[i-slider]` |
| :icon[i-gear] | `:icon[i-gear]` |
| :icon[i-key] | `:icon[i-key]` |
| :icon[i-message] | `:icon[i-message]` |
| :icon[i-bell] | `:icon[i-bell]` |
| :icon[i-dialog] | `:icon[i-dialog]` |
| :icon[i-cloud-upload] | `:icon[i-cloud-upload]` |
| :icon[i-home] | `:icon[i-home]` |
| :icon[i-link] | `:icon[i-link]` |
| :icon[i-download] | `:icon[i-download]` |
| :icon[i-trash] | `:icon[i-trash]` |
| :icon[i-clock] | `:icon[i-clock]` |
| :icon[i-sort] | `:icon[i-sort]` |
| :icon[i-image] | `:icon[i-image]` |
| :icon[i-bookmark] | `:icon[i-bookmark]` |
| :icon[i-cube] | `:icon[i-cube]` |
| :icon[i-play] | `:icon[i-play]` |

## ic- 系列

| 图标 | Markdown |
| --- | --- |
| :icon[ic-folder] | `:icon[ic-folder]` |
| :icon[ic-heart] | `:icon[ic-heart]` |
| :icon[ic-sun] | `:icon[ic-sun]` |
| :icon[ic-camera] | `:icon[ic-camera]` |
| :icon[ic-palette] | `:icon[ic-palette]` |
| :icon[ic-bank] | `:icon[ic-bank]` |
| :icon[ic-basketball] | `:icon[ic-basketball]` |
| :icon[ic-briefcase] | `:icon[ic-briefcase]` |
| :icon[ic-plant] | `:icon[ic-plant]` |
| :icon[ic-cat] | `:icon[ic-cat]` |
| :icon[ic-book] | `:icon[ic-book]` |
| :icon[ic-globe] | `:icon[ic-globe]` |
| :icon[ic-eye] | `:icon[ic-eye]` |
| :icon[ic-panda] | `:icon[ic-panda]` |
| :icon[ic-tree] | `:icon[ic-tree]` |
| :icon[ic-cup] | `:icon[ic-cup]` |
| :icon[ic-gamepad] | `:icon[ic-gamepad]` |
| :icon[ic-moon] | `:icon[ic-moon]` |
| :icon[ic-luggage] | `:icon[ic-luggage]` |
| :icon[ic-medal] | `:icon[ic-medal]` |
| :icon[ic-planet] | `:icon[ic-planet]` |
| :icon[ic-plane] | `:icon[ic-plane]` |
| :icon[ic-owl] | `:icon[ic-owl]` |
| :icon[ic-penguin] | `:icon[ic-penguin]` |
| :icon[ic-file] | `:icon[ic-file]` |
| :icon[ic-gift] | `:icon[ic-gift]` |
| :icon[ic-music] | `:icon[ic-music]` |
| :icon[ic-star] | `:icon[ic-star]` |
| :icon[ic-cloud] | `:icon[ic-cloud]` |
| :icon[ic-coffee] | `:icon[ic-coffee]` |
| :icon[ic-rocket] | `:icon[ic-rocket]` |
| :icon[ic-flower] | `:icon[ic-flower]` |
| :icon[ic-flame] | `:icon[ic-flame]` |
| :icon[ic-leaf] | `:icon[ic-leaf]` |
| :icon[ic-code] | `:icon[ic-code]` |
| :icon[ic-image] | `:icon[ic-image]` |
| :icon[ic-pin] | `:icon[ic-pin]` |
| :icon[ic-shield] | `:icon[ic-shield]` |
| :icon[ic-bolt] | `:icon[ic-bolt]` |
| :icon[ic-diamond] | `:icon[ic-diamond]` |
