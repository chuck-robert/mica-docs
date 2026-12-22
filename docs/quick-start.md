---
tags: [入门]
title: 快速开始
description: 从本地安装包创建站点，写下第一页并检查构建结果。
group: 入门
iconColor: random
icon: i-arrow-right
order: 1
---

## 生成并安装工具

安装 Node.js 22.12 或更高版本。在 mica-docs 源码目录运行：

```sh
npm ci
npm pack
```

在准备存放文档项目的目录安装刚生成的包。将下面的路径换成实际位置。

```sh
npm install --global /path/to/mica-docs-0.3.0.tgz
mica-docs init my-docs
cd my-docs
mica-docs dev
```

打开终端打印的网址。修改 Markdown 后，等待终端提示更新，再刷新页面。

## 添加页面

在 `docs/guide.md` 写入以下内容。侧栏自动收录新页面，`order` 越小越靠前。

```md
---
title: 安装指南
group: 入门
order: 2
---

## 环境准备

请安装 Node.js 22.12 或更高版本。
```

在首页用 `[安装指南](guide.md)` 链接到新页。发布时链接将指向 `guide.html`。

## 构建和预览

```sh
mica-docs build
mica-docs preview
```

打开 `http://127.0.0.1:4173/guide.html` 验证直达链接。维护本手册时，也可以在源码仓库直接运行 `npm run dev`、`npm run build` 和 `npm run preview`。
