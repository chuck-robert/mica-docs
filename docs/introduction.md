---
tags: [入门]
title: Mica Docs 使用手册
description: 用 Markdown 编写组件指南、交互示例和 API 参考，一次构建即可部署到静态服务器。
group: 入门
iconColor: random
icon: i-layers
order: 0
---

## 从这里开始

:icon[i-layers] 初次搭建文档站时，先按[快速开始](quick-start.md)运行本地站点，再用[组件语法](writing.md)编写第一个演示。

| 你想做什么 | 阅读 |
| --- | --- |
| 将 Vue 文档组件改写成 Markdown | [组件语法](writing.md) |
| 插入公式、图标和表情 | [富文本](media.md) · [图标目录](icons.md) |
| 修改主题、导航和站点路径 | [配置与部署](configuration.md) |

## 文档如何交付

每个 Markdown 文件都有对应的 HTML 页面。比如 `docs/guide/button.md` 会生成 `dist/guide/button.html`。正文、目录和公式在构建时生成，搜索和代码复制由浏览器完成。
