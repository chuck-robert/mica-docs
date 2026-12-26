---
title: 快速开始
description: 安装本地 CLI，验证首页、文章和生产构建三个入口。
group: 入门
tags: [入门]
---

## 安装并初始化

需要 Node.js 22.12 或更高版本。在本仓库运行 `npm ci` 安装锁文件中的依赖。如果只是维护本站，直接运行 `npm run dev`。创建独立站点时，先运行 `npm pack`，再把生成的包安装到本机：

~~~sh
npm install --global /path/to/mica-docs-0.3.0.tgz
mica-docs init my-docs
cd my-docs
mica-docs dev
~~~

初始化使用空目录。打开终端打印的完整地址；默认端口为 5173。可用 `mica-docs dev --port 5180` 指定端口。

## 修改三个入口

1. 打开 `docs/index.md`，修改首页正文，再刷新根路径。
2. 在 `docs/.config/header.md` 写入 `[安装指南](/install.md)`。
3. 新建 `docs/install.md`，填写下面的内容。点击首页导航应到达 `install.html`。

~~~md
---
title: 安装指南
group: 入门
order: 1
---

## 环境检查

先运行 `node --version` 确认本机版本。
~~~

## 交付前预览

停止开发服务后运行 `mica-docs build` 和 `mica-docs preview`。从预览地址直接打开 `/install.html`，检查标题和章节锚点。正式部署前在根配置设置域名与路径，详见[配置与部署](configuration.md)。想修改首页命令、页脚或区域动画时，继续阅读[区域配置](regions.md)。
