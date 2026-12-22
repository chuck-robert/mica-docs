---
title: 主题、插件与特殊页面
group: 站点配置
tags: [主题, 扩展]
---
# 主题、插件与特殊页面

## 页面开关

独立首页位于 `/`，标签聚合页位于 [tags.html](/tags.html)。两者默认开启。关闭首页后，根地址进入文档入口。404 是系统页面，始终输出，可[预览 404](/404.html)。

在每个语言和版本的文档目录中，用 `_pages/about.md` 创建特殊页面。它会进入文档侧栏、搜索和站点地图，输出为同级的 `about.html`。特殊页默认开启，没有源码面板。按文件名关闭即可从构建和导航中移除。本站的[阅读入口](/resources.html)演示了主题提供的特殊页。

~~~js
export default {
  specialPages: { home: true, tags: true, about: false },
  theme: 'system',
  themeDir: './theme'
}
~~~

## 编写主题

在主题目录放置 `style.css`。它在内置样式之后加载。样式引用的字体和图片放在 `assets/`，例如 `url('./assets/paper.webp')`。在 `pages/resources.md` 编写主题的特殊页面，可使用普通文档的 Markdown 组件。英文版示例路径是 `pages/en/resources.md`，历史英文版为 `pages/v1/en/resources.md`。项目文档目录中的同名 `_pages/resources.md` 优先。

~~~css
.docs-brand strong { font-weight: 750; }
html.docs-dark .docs-brand small { color: #a9d8d0; }
~~~

## 侧栏品牌与标志

`logo` 可以选用 `folio`（折页）、`prism`（棱镜）、`ink`（书印），也可以使用 public 下的图片或 HTTPS 图片地址。侧栏默认沿用站点标志和标题，版本随当前手册切换。将 `sidebarBrand` 设为 `false` 可收起整个品牌区。

| 折页 · folio | 棱镜 · prism | 书印 · ink |
| --- | --- | --- |
| <img src="./_mica/brand/folio.svg" width="56" alt="折页"> | <img src="./_mica/brand/prism.svg" width="56" alt="棱镜"> | <img src="./_mica/brand/ink.svg" width="56" alt="书印"> |

~~~js
export default {
  logo: 'folio',
  sidebarBrand: {
    icon: 'prism', name: 'Mica Docs', subtitle: '开发者手册', version: '预览版',
    showIcon: true, showName: true, showSubtitle: true, showVersion: false
  }
}
~~~

## 开发插件

`plugins` 按数组顺序执行，可以填写插件对象或相对项目根目录的 ESM 文件路径。路径形式支持开发服务监听插件文件。每个插件可实现下列任意钩子。代码在本地构建进程中执行。

~~~js [mica.config.mjs]
export default { plugins: ['./plugins/product.mjs'] }
~~~

~~~js [plugins/product.mjs]
export default {
  name: 'product-name',
  transform(source, { file, scope }) {
    return source.replaceAll('{{product}}', 'Mica Docs')
  },
  markdown(md) {
    md.renderer.rules.hr = () => '<hr class="product-divider">'
  }
}
~~~

`transform` 在解析 frontmatter 之前接收完整源文件，支持异步返回。单独配置 Markdown-it 可以用 `markdown.config(md)`。
