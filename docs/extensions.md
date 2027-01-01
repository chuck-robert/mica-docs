---
title: 主题与特殊页面
description: 为站点提供独立样式、品牌和可开关的 Markdown 页面。
group: 站点设置
tags: [站点设置]
---

## 创建主题目录

在项目根建立 `theme/style.css`，并设置 `themeDir: './theme'`。这个文件在内置主题之后加载。样式引用的字体和图片放在 `theme/assets/`，CSS 内使用相对路径，例如 `url('./assets/title.woff2')`。可以分别覆盖 `.docs-brand strong` 和 `html.docs-dark .docs-brand strong` 来检查明暗模式。

## 设置标志与侧栏

默认标志名为 `jelly`。旧站点仍可指定 `folio`、`prism`、`ink`。自有图片放在 `public/` 下，从站点根引用。侧栏可以使用另一张图片。下例保留站名和图标，隐藏版本徽标。

~~~js
export default {
  themeDir: './theme',
  logo: 'jelly',
  sidebarBrand: {
    name: '作者手册', subtitle: '开发文档', showVersion: false,
    showName: true, showIcon: true, showSubtitle: true
  }
}
~~~

`sidebarBrand: false` 会收起整个品牌区。填写 `icon`、`name` 或 `version` 可覆盖对应值；未指定版本时随手册版本切换。站点配置的 `icon` 用于页面默认图标，图片路径还会作为标志和浏览器标签页图标的回退，详见[图标目录](icons.md)。

## 提供或覆盖一个特殊页

在 `theme/pages/about.md` 写入页面正文。主题提供的英文页放在 `theme/pages/en/about.md`，历史英文页可放在 `theme/pages/v1/en/about.md`。项目作者可用该语言目录下的 `.pages/about.md` 替换主题版本。旧目录 `_pages` 仍可读取。特殊页进入导航和搜索，默认没有源码面板。

~~~js
export default { specialPages: { about: false, tags: true, home: true } }
~~~

关闭 `about` 会移除对应 HTML；关闭 `home` 后根路径进入手册。404 始终保留。可打开本站的[阅读入口](/resources.html)查看主题页面效果。

## 选择扩展位置

改颜色和布局用主题 CSS，改文案或动画用[区域文件](regions.md)，为所有 Markdown 文章增加语法或派生元数据用[插件开发指南](plugin-guide.md)。
