---
title: 快速开始
description: 安装本地 CLI，验证首页、文章和生产构建三个入口。
group: 入门
tags: [入门]
---

## 安装并初始化

需要 Node.js 22.12 或更高版本。在已有项目里安装 CLI，再运行交互式初始化：

~~~sh
npm install @stearsoft/mica-docs
npx mica-docs init
npm run docs:dev
~~~

初始化向导会先询问语言，默认 English，输入 `2` 选择简体中文，输入 `3` 选择繁體中文；后续提示和生成的内容都会使用所选语言。也可以通过 `--lang en|zh-CN|zh-TW` 直接指定。其余问题如下，直接回车接受灰色显示的默认值：

| 问题 | 默认值 | 写入位置 |
| --- | --- | --- |
| 配置文件目录 | `.` | 该目录下的 `mica.config.mjs` |
| Markdown 文档目录 | `docs` | 配置项 `srcDir` |
| 站点标题 | 包名或当前目录名 | 配置项 `title` |
| 站点描述 | 所选语言的默认描述 | 配置项 `home.description` 与首页 |
| 默认配色 | 跟随系统 | 配置项 `theme`，可选 `system`、`light`、`dark` |
| 写入 npm 脚本 | 是 | `package.json` 的 `scripts` |
| 脚本前缀 | `docs` | `docs:dev`、`docs:build`、`docs:preview` |

配置文件已存在时，向导会先确认是否覆盖；已有的 Markdown 和 `.config` 文件保留不动。`--yes` 使用默认值跳过询问（默认英文），适合脚本或 CI；`--force` 直接覆盖已有配置。配置目录不在项目根目录时，脚本会自动带上 `--config`，例如 `mica-docs dev --config "config/mica.config.mjs"`。

没有现成项目时，可以在空目录执行 `npx @stearsoft/mica-docs init my-docs`：向导会在 `my-docs` 中执行，并生成包含依赖的 `package.json`，随后进入该目录运行 `npm install` 和 `npm run docs:dev`。也可以使用全局安装 `npm install --global @stearsoft/mica-docs`，命令直接写作 `mica-docs`。

本地安装不会把 `mica-docs` 加入系统 PATH；配置了 npm 脚本后使用 `npm run docs:dev`，未配置脚本时使用 `npx mica-docs dev`。后文的 `mica-docs build` 与 `mica-docs preview` 对应为 `npm run docs:build` 与 `npm run docs:preview`。打开终端打印的完整地址；默认端口为 5173，可用 `--port 5180` 指定端口。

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

停止开发服务后运行 `npm run docs:build` 和 `npm run docs:preview`。从预览地址直接打开 `/install.html`，检查标题和章节锚点。正式部署前在根配置设置域名与路径，详见[配置与部署](configuration.md)。想修改首页命令、页脚或区域动画时，继续阅读[区域配置](regions.md)。
