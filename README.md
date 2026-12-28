# Mica Docs

从 mica-ui 提取的独立 Markdown 静态站点生成器。支持交互式 Vue 示例、代码组、公式、Mermaid 和图库。构建产物可以直接部署到静态服务器。

![Mica Docs 首页，包含 由 Markdown 编写的首页章节](screenshots/homepage.png)

## 本地运行

需要 Node.js 22.12 或更高版本。

```sh
npm ci
npm run dev
npm run build
npm run preview
```

`docs/` 是用本工具编写的使用手册。阅读 [快速开始](docs/quick-start.md)、[组件语法](docs/writing.md)、[富文本](docs/media.md) 和 [站点配置](docs/configuration.md)。`npm pack` 生成可安装的 CLI 包，安装后用 `mica-docs init my-docs` 初始化站点。

文档外壳、搜索、文章、演示、组件库、图标和样式来自 mica-ui 0.2.0（Apache-2.0），源码在 [src/theme](src/theme)。Markdown 编译器将文章映射到这些 Vue 组件，构建时预渲染每个页面。可以在[在线调试示例](docs/playground.md)中查看原版按钮属性面板的 Markdown 用法。

[导航、语言与版本](docs/site-options.md) 介绍多语言目录、历史版本、分类首页、封面和阅读选项。

## 系统配置和插件

`docs/.config/` 中的 `home.md`、`header.md`、`footer.md`、`menu.md`、`404.md` 分别设置对应区域。可以用 Markdown 写内容，并添加 `js mica:mount` 围栏实现动画与交互。[区域接口与示例](docs/regions.md)

把默认导出的 ES 模块放在 `docs/.plugins/` 即可加载。可注册 Markdown-it 规则、异步转换源文或为特定语言补充 frontmatter。阅读[插件开发指南](docs/plugin-guide.md)和[插件 API](docs/plugin-api.md)。

## 首页与源码

编辑 `docs/index.md` 可以修改独立首页的标题、简介和正文。手册入口由 `docs/introduction.md` 提供，访问地址为 `/introduction.html`。

普通文章默认关闭源码查看。需要让读者看到某篇文章的 Markdown 时，在该文章的 frontmatter 中设置 `showSource: true`。构建仅为开启此选项的文章输出源码文件。

## 页面截图

![Markdown 文档中的代码组、差异高亮与片段导入](screenshots/markdown.png)

<img src="screenshots/mobile-404.png" alt="手机版 404 页面与文档搜索" width="300">

关于图库、Mermaid、标签、图片优化、导出和订阅，见[图解与发布](docs/publishing.md)。
