---
title: 认识插件
description: 插件运行在哪里、什么时候被调用、能改变什么，以及它和主题、区域脚本的分工。
group: 插件
tags: [插件]
order: 5.6
---

## 插件是一份构建期模块

插件是放在 `srcDir/.plugins/` 或通过配置引入的 ES 模块，默认导出普通对象。构建器在 Node.js 中执行它的钩子，再把结果写进静态 HTML。插件代码不会被复制到输出目录，也不会被读者下载。

一份最小插件如下：

~~~js
export default {
  name: 'hello',
  transform(source) {
    return source.replaceAll('WORLD', 'Mica')
  }
}
~~~

三个钩子覆盖三个阶段：

| 钩子 | 执行阶段 | 适合做什么 |
| --- | --- | --- |
| `markdown(md, config)` | 创建 Markdown-it 解析器时 | 注册短码、容器和渲染规则 |
| `transform(source, ctx)` | 读取文件后、解析 frontmatter 前 | 改写整份源文、引入外部片段 |
| `frontmatter(meta, ctx)` | 解析 YAML 后、生成页面元数据前 | 补全或覆盖标题、标签、分组等字段 |

钩子的准确签名与返回值见[插件 API](plugin-api.md)。

## 一次构建中发生什么

1. 读取 `mica.config.mjs`，先加载 `plugins` 配置中的模块，再加载 `srcDir/.plugins/` 中发现的文件，并校验插件对象。
2. 创建 Markdown-it 实例，依次调用每个插件的 `markdown(md, config)`。这一步每次构建只执行一次，而且是同步的。
3. 用同一个解析器渲染 `.config/` 中的区域 Markdown（页头、页脚、首页正文等）。区域文件只经过 Markdown 规则，不经过 `transform` 和 `frontmatter`。
4. 对每个页面（含主题提供的特殊页）依次执行：`transform` → 解析 YAML → `frontmatter` → Markdown 解析 → 生成路由、搜索和页面数据。
5. 全部页面成功后才写入输出目录。任何一步抛错都会中止本次构建，上一次成功构建的产物保持不变。

## 与其它扩展方式的分工

| 需求 | 应使用的机制 |
| --- | --- |
| 调整颜色、字体、间距或布局 | 主题 CSS，见[主题与特殊页面](extensions.md) |
| 改首页、页头、页脚、菜单的文案与浏览器动画 | `.config/` 区域文件，见[区域配置](regions.md) |
| 在单篇文章中使用提示块、代码组、片段引用 | Markdown 扩展，见[Markdown 扩展](markdown-extensions.md) |
| 为所有文章增加语法、批量改写源文、派生页面字段 | 插件 |
| 搜索索引、RSS、路由和页面排序 | 构建器内置行为，插件不应重复实现 |

## 插件的边界

插件就是普通 Node.js 代码：可以读取文件、访问网络或导入其他包。为了构建可复现且容易排查，建议：

- **只处理需要的页面**：按 `ctx.file`、`ctx.scope.locale` 或页面路径提前返回，避免影响特殊页和首页。
- **让结果确定**：相同输入得到相同输出，不在钩子里直接依赖当前时间或随机数；日期由作者的 `updatedAt`、Git 提交或文件时间派生，见[改写源文与页面字段](plugin-source.md)。
- **登记外部依赖**：读取 Markdown 之外的文件时调用 `ctx.addWatchFile(path)`，开发服务才会在文件变化时重建。
- **保持幂等**：同一份源文只处理一次，不要依赖调用次数；`transform` 和 `frontmatter` 不需要修改时返回 `undefined`。
- **转义输出**：把数据转成 HTML 时使用 `md.utils.escapeHtml`，转成 Markdown 表格时转义竖线和换行，见[实用配方](plugin-recipes.md)。
- **失败时给出位置**：在抛出的错误里写明外部文件名、占位符或所在段落；构建器还会在处理页面错误之前附加源文件名。

## 放在哪里

| 位置 | 加载方式 | 适合 |
| --- | --- | --- |
| `srcDir/.plugins/*.mjs` | 自动发现 | 当前项目自己的语法和元数据规则 |
| `mica.config.mjs` 的 `plugins` 字符串 | 相对项目根解析 | 放在项目其他目录的插件文件 |
| `mica.config.mjs` 中导入的对象 | 读取配置时引入 | 从 npm 安装的共享插件 |

典型的项目结构：

~~~text
my-docs/
├─ mica.config.mjs
├─ docs/
│  ├─ .plugins/
│  │  ├─ 10-defaults.mjs
│  │  └─ reading-key.mjs
│  ├─ .partials/
│  │  └─ release.md
│  └─ quick-start.md
└─ public/
~~~

`srcDir/.plugins/` 只扫描第一层的 `.js` 和 `.mjs` 文件，跳过以点开头的文件和子目录。文件名前缀用于控制加载顺序，例如 `10-defaults.mjs` 先于 `20-shortcuts.mjs`。`plugins` 配置项中的模块始终排在自动发现之前，同一路径只加载一次。完整规则见[插件 API](plugin-api.md#discovery)。

## 下一步

写第一个能运行的插件见[第一个插件](plugin-quickstart.md)。如果已经有明确目标，直接跳到[实用配方](plugin-recipes.md)，或在[插件 API](plugin-api.md)查参数与错误格式。
