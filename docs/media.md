---
tags: [Markdown, 富文本]
title: 公式、图标与表情
description: 在同一段 Markdown 中混排数学表达式、Mica 图标和项目自己的表情包。
group: 编写文档
iconColor: random
icon: i-sparkles
order: 3
---

## 选择表达方式

用行内公式解释变量，用独立公式呈现推导结果。界面操作名可以配 Mica 图标；有品牌含义的表情适合使用自己的图片短码。三者均可与普通 Markdown 文本混排。

## 数学公式

写下 `$A = \pi r^2$` 得到行内公式 $A = \pi r^2$。独立公式使用两行 `$$` 包裹表达式：

```latex
$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$
```

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$

公式由 KaTeX 预渲染。发布后直接刷新深层文章，检查分式、上下标和字体是否完整。如果页面可见但数学字体缺失，请确认部署时一并上传了 `_mica/fonts/`。通过 `markdown.math: false` 可以关闭公式解析。

## Mica 图标

在文字旁写 `:icon[i-search]` 即可显示 :icon[i-search] 搜索。保留 mica-ui 的原始名称，包括 `i-` 和 `ic-` 前缀。查看[完整图标目录](icons.md)。

## Emoji 和图片表情

输入 `:sparkles:` 或 `:rocket:` 得到 :sparkles: 和 :rocket:。行内代码和示例代码保留原始写法。

将自己的 GIF、PNG 或 SVG 放在 `public/stickers/`，在配置的 `stickers` 中设置名字与文件路径：

```js
stickers: { mica: '/stickers/mica.svg' }
```

写 `:sticker[mica]` 即可插入 :sticker[mica]。需要标题和替代文本的插图请使用 Markdown 图片；需要一组可缩放图片时，使用[图库](publishing.md)。
