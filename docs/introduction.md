---
title: Mica Docs 使用手册
description: 从建站、写作到插件开发，沿着同一个项目走一遍。
group: 入门
tags: [入门]
---

## 第一次使用

在[快速开始](quick-start.md)中安装 CLI，创建空项目并预览第一篇文章。保存 Markdown 后，页面会在浏览器中更新；正式发布前，用静态预览检查同一个地址。默认首页是 `/`，手册入口是 `/introduction.html`。

## 按任务阅读

| 你正在做什么 | 阅读顺序 |
| --- | --- |
| 把已有说明整理成文档 | [文章结构](authoring.md) → [组件语法](writing.md) → [Markdown 扩展](markdown-extensions.md) |
| 编写可操作的组件示例 | [在线调试](playground.md) → [图标目录](icons.md) → [公式与表情](media.md) |
| 修改站点外观和菜单 | [区域配置](regions.md) → [主题与特殊页](extensions.md) |
| 维护多个版本或语言 | [内容目录与版本切换](site-options.md) |
| 开发自己的写作语法 | [插件 API 与完整示例](plugin-api.md) |
| 准备上线 | [图片、图库和分享](publishing.md) → [部署配置](configuration.md) |

## 文件从哪里来

普通文章和配套资源放在 `docs/`。公共下载文件放在 `public/`。系统输入放在点目录中：`.config` 提供站点区域，`.plugins` 提供构建插件，`.partials` 存放只供引用的片段。生成器将文章编译成 HTML，并生成搜索索引、RSS 和站点地图。
