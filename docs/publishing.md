---
title: 图库、图解与发布
description: 在 Markdown 中展示一组图片、绘制流程图，并为文章设置标签与分享信息。
group: 编写文档
iconColor: random
tags: [Markdown, 富文本, 发布]
icon: i-image
order: 4.5
---
## 准备一篇可分享的图文指南

先给文章写明 `title`、`description` 和 `tags`。把同一组图片放入图库；描述时序或状态转换时，使用文本可维护的 Mermaid 图。构建完成后，分别检查移动端浏览、图片下载、RSS 和分享卡片。

## 图库

用 `::: gallery 标题` 包裹 Markdown 图片。替代文字描述图片，可选的图片标题显示在缩略图下方。顶部显示文件名，底部缩略图和两侧箭头均可换图。点击「大图」打开查看器。滚轮或双指捏合缩放，放大后拖动平移；鼠标也可按住 Shift 上下拖动缩放。双击图片重置或放大。

::: gallery Mica 视觉素材
![Mica 渐变壁纸](/covers/mica.svg "文档封面")
![Mica 表情](/stickers/mica.svg "手册表情")
:::

## Mermaid 图解

将围栏语言写为 `mermaid`。图解随文档的明暗主题切换。静态 HTML 保留源代码，浏览器负责绘图。

```mermaid
flowchart LR
  A[Markdown] --> B[构建]
  B --> C[HTML]
  B --> D[RSS]
```

### 接口调用顺序

时序图适合说明异步请求何时发出、何时得到结果。展开每张图下面的「Mermaid 源码」可以复制示例。

~~~mermaid
sequenceDiagram
    participant A as 作者
    participant D as 开发服务
    participant B as 浏览器
    A->>D: 保存 Markdown
    D->>B: 推送新内容
    B-->>A: 更新预览
~~~

### 文档发布状态

~~~mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Review: 提交
    Review --> Draft: 修改
    Review --> Published: 发布
    Published --> [*]
~~~

### 内容分类占比

~~~mermaid
pie title 示例文章分类
    "入门" : 3
    "组件" : 6
    "站点配置" : 2
~~~

## 图片与原图

文档中的本地 PNG、JPEG、AVIF、TIFF 插图、图库图片及封面在构建时生成 WebP 引用。需要保留像素细节时，写 `![原图](./diagram.png?original)`。SVG、GIF 和远程图片保持原格式。也可用以下配置统一排除指定路径：

```js
images: { quality: 82, exclude: ['artwork/**', '**/*.original.png'] }
```

默认保留源图供已有下载链接、CSS 和自定义 Vue 组件使用。若只部署优化图，可设 `images.keepOriginals: false`；显式标记 `?original` 的文件始终保留。

## 标签聚合

在页首写 `tags: [Markdown, 发布]`，也支持单个 `tag: 发布`。文章标题下的标签链接到当前语言和版本的标签聚合页；每个标签列出关联文章。

## 首页、订阅与分享

站点首页位于 `/`，默认文档入口是 `/introduction.html`。构建会生成独立的 `index.html`、`404.html`、`rss.xml` 和每页的 Open Graph 元信息。将托管平台的错误页指向 `404.html`。订阅地址为[站点 RSS](/rss.xml)。

发布前从静态预览直接打开本文，再检查 HTML 的 `og:url` 和 `og:image`。在站点配置设置正式域名 `site`。分享图片优先使用页首 `ogImage`，其次使用站点 `ogImage`、文章封面或默认站点图片。本页目录下方的工具栏可回到顶部、复制当前链接或导出 PNG、分页 PDF。

