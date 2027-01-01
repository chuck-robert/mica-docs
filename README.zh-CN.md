# Mica Docs

从 mica-ui 提取的独立 Markdown 静态站点生成器。支持交互式 Vue 示例、代码组、公式、Mermaid 和图库。构建产物可以直接部署到静态服务器。

[English](https://github.com/chuck-robert/mica-docs/blob/main/README.md) · **简体中文** · [繁體中文](https://github.com/chuck-robert/mica-docs/blob/main/README.zh-TW.md)

![Mica Docs 首页，包含由 Markdown 编写的首页章节](https://raw.githubusercontent.com/chuck-robert/mica-docs/main/screenshots/homepage.png)

## 安装与使用

需要 Node.js 22.12 或更高版本。在项目里安装 CLI，然后运行交互式初始化：

```sh
npm install @stearsoft/mica-docs
npx mica-docs init
npm run docs:dev
```

`init` 会先询问向导语言，默认英文，可选简体中文和繁体中文；然后询问配置文件目录、Markdown 文档目录、站点标题、站点描述、默认配色、是否把 `dev`、`build`、`preview` 脚本写入 `package.json`，以及脚本前缀。直接回车接受灰色显示的默认值；默认配置为 `mica.config.mjs`、文档目录为 `docs`、脚本前缀为 `docs`。`--yes` 使用默认值跳过询问，`--force` 强制覆盖已有配置，`--lang en|zh-CN|zh-TW` 可直接选择语言。已有的 Markdown 文件不会被覆盖，配置文件已存在时会先确认是否覆盖。

也可以创建独立站点：在空目录执行 `npx @stearsoft/mica-docs init my-docs`，或全局安装后运行 `mica-docs init my-docs`。本地安装的 `mica-docs` 不在系统 PATH 中，初始化之后使用 `npm run docs:dev` 或 `npx mica-docs` 调用。默认端口为 5173，可用 `--port 5180` 指定。

## 本地运行

以下命令用于维护本仓库源码。

```sh
npm ci
npm run dev
npm run build
npm run preview
```

`docs/` 是用本工具编写的使用手册。阅读[快速开始](https://github.com/chuck-robert/mica-docs/blob/main/docs/quick-start.md)、[组件语法](https://github.com/chuck-robert/mica-docs/blob/main/docs/writing.md)、[富文本](https://github.com/chuck-robert/mica-docs/blob/main/docs/media.md)和[站点配置](https://github.com/chuck-robert/mica-docs/blob/main/docs/configuration.md)。`npm pack` 生成可安装的 CLI 包，安装后在项目里运行 `mica-docs init` 初始化站点。

文档外壳、搜索、文章、演示、组件库、图标和样式来自 mica-ui 0.2.0（Apache-2.0），源码在 [src/theme](https://github.com/chuck-robert/mica-docs/tree/main/src/theme)。Markdown 编译器将文章映射到这些 Vue 组件，构建时预渲染每个页面。可以在[在线调试示例](https://github.com/chuck-robert/mica-docs/blob/main/docs/playground.md)中查看原版按钮属性面板的 Markdown 用法。

[导航、语言与版本](https://github.com/chuck-robert/mica-docs/blob/main/docs/site-options.md)介绍多语言目录、历史版本、分类首页、封面和阅读选项。

## 系统配置和插件

`docs/.config/` 中的 `home.md`、`header.md`、`footer.md`、`menu.md`、`404.md` 分别设置对应区域。可以用 Markdown 写内容，并添加 `js mica:mount` 围栏实现动画与交互。详见[区域接口与示例](https://github.com/chuck-robert/mica-docs/blob/main/docs/regions.md)。

把默认导出的 ES 模块放在 `docs/.plugins/` 即可加载。可注册 Markdown-it 规则、异步转换源文或为特定语言补充 frontmatter。阅读[插件开发指南](https://github.com/chuck-robert/mica-docs/blob/main/docs/plugin-guide.md)和[插件 API](https://github.com/chuck-robert/mica-docs/blob/main/docs/plugin-api.md)。

## 首页与源码

编辑 `docs/index.md` 可以修改独立首页的标题、简介和正文。手册入口由 `docs/introduction.md` 提供，访问地址为 `/introduction.html`。

普通文章默认关闭源码查看。需要让读者看到某篇文章的 Markdown 时，在该文章的 frontmatter 中设置 `showSource: true`。构建仅为开启此选项的文章输出源码文件。

## 页面截图

![Markdown 文档中的代码组、差异高亮与片段导入](https://raw.githubusercontent.com/chuck-robert/mica-docs/main/screenshots/markdown.png)

<img src="https://raw.githubusercontent.com/chuck-robert/mica-docs/main/screenshots/mobile-404.png" alt="手机版 404 页面与文档搜索" width="300">

关于图库、Mermaid、标签、图片优化、导出和订阅，见[图解与发布](https://github.com/chuck-robert/mica-docs/blob/main/docs/publishing.md)。
