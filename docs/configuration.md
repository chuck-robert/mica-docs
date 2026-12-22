---
tags: [配置]
title: 配置与部署
description: 在站点根目录维护 mica.config.mjs，配置导航、主题、Markdown 插件和发布路径。
group: 站点设置
iconColor: random
icon: i-gear
order: 5
---

## 站点配置

```js
export default {
  title: '团队手册',
  version: '1.0',
  lang: 'zh-CN',
  site: 'https://docs.example.org',
  base: '/manual/',
  accent: '#4263eb',
  stylesheet: 'theme.css',
  tocDepth: 3,
  srcDir: 'docs',
  publicDir: 'public',
  outDir: 'dist',
  markdown: { typographer: true },
  extendMarkdown(md) {
    // md.use(yourMarkdownItPlugin)
  }
}
```

`site` 填写生产站点的域名，`base` 填写部署路径，开头和结尾都要有斜线。根目录部署时使用 `/`。正文内以单个斜线开头的链接会自动带上部署路径。

## 主题和导航

将额外的 CSS 放在 `public/theme.css`，用 `stylesheet` 指向它。可以覆盖 `--surface`、`--ink`、`--accent` 和 `--line`，用 `html.docs-dark` 设置深色模式。侧栏按页面的 `group` 分组，页内目录从二级标题收录到 `tocDepth` 指定的层级。

## 搜索引擎和大模型入口

构建器根据实际页面和部署地址生成 `sitemap.xml`。手动编辑 `public/llms.txt` 写入文档介绍、关键页面和摘要，编辑 `public/robots.txt` 指定抓取指令。这两个文件会逐字节复制到输出根目录；缺少源文件时生成空文件。

## 静态托管

将整个 `dist/` 上传到对应路径，保留子目录和 `_mica/` 资源。页面可通过完整的 `.html` 地址直接访问。构建会清理已移除的页面，建议为每个站点使用专属输出目录。
