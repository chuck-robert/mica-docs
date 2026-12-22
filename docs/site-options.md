---
tags: [配置]
title: 导航、语言与版本
description: 为同一文档站配置译本、历史版本、根级页面、封面和阅读导航。
cover: /covers/mica.svg
coverAlt: Mica 渐变壁纸
iconColor: random
group: 站点设置
order: 6
---
## 选择内容目录

以下配置以 `srcDir` 为起点，依次拼接版本目录与语言目录。每个组合都要有自己的 `index.md`。当前手册就是一个可运行的例子。

```js
export default {
  srcDir: 'docs',
  versions: [{ id: 'current', label: '最新版', dir: '.' }, { id: 'v1', label: '0.1', dir: 'v1' }],
  locales: [{ id: 'zh-CN', label: '简体中文', dir: '.' }, { id: 'en', label: 'English', dir: 'en' }],
  defaultVersion: 'current',
  defaultLocale: 'system',
  fallbackLocale: 'zh-CN',
  theme: 'system',
  pagination: true,
  flatRoutes: false,
  menu: [{ label: '指南', children: [{ label: '快速开始', href: '/quick-start.html' }] }]
}
```

默认组合的页面直接位于站点根目录。英文版和历史版分别使用 `/en/`、`/v1/` 和 `/v1/en/` 前缀。从独立首页点击「阅读文档」时优先使用保存的语言；设置 `defaultLocale: 'system'` 时再匹配浏览器语言，最后使用配置的回退语言。固定中文可用 `defaultLocale: 'zh-CN'`；显式 HTML 链接保持自己的语言。

版本和语言按源文件相对路径配对。译本文件名不同时，在两页页首设置相同的 `key`。切换到缺少对应文章的版本或译本时，进入它的首页。菜单中的本地链接以站点部署根为基准，外链可使用完整 HTTPS URL。

## 根级文章与分类

省略 `group` 即可直接列在侧栏根级。选择 `flatRoutes: true` 可将 `guide/start.md` 输出为当前语言、版本前缀下的 `start.html`，重名时构建报错。分类首页写 `type: category` 和 `group`，面包屑会优先跳到该页；分类没有首页时跳到第一篇文章。

## 封面、图标与日期

```yaml
---
title: 安装指南
cover: /stickers/mica.svg
coverAlt: Mica 标识
icon: i-gear
iconColor: random
updatedAt: '2026-12-20'
---
```

封面还支持页面旁的相对图片和网络 URL。页面图标使用指定颜色，或按页面标识稳定地取一个随机色；站点级 `iconColor` 可统一设置默认值。正文中写 `:icon[i-sparkles]{color="#7048e8"}` 可得到 :icon[i-sparkles]{color="#7048e8"}。最后更新时间按页首日期、Git 提交时间、文件修改时间的顺序取值。

## 阅读偏好

右上角可选择跟随系统、浅色或深色，浏览器会记住读者的选择。站点默认值可设为 `theme: 'system'`、`'light'` 或 `'dark'`。上一篇和下一篇默认开启，按当前侧栏顺序排列，用 `pagination: false` 关闭。

::: info 提示
提示块可以包含列表、链接和 **强调文字**。
:::

::: warning 注意
扁平路由下，同一语言与版本中的文件名必须唯一。
:::

::: danger 发布前检查
修改生产域名后，请重新生成 sitemap。
:::


## 菜单与阅读信息

以下选项均默认开启，可独立设为 false。移动端把语言和版本收进侧栏，主题开关留在顶部。

~~~js
export default {
  mergeMenus: true,       // 桌面合并语言、版本、主题和自定义菜单
  readingProgress: true, // 根据文章滚动位置更新目录进度条
  readingTime: true      // 在版本、更新时间后显示预计阅读分钟数
}
~~~

## 特殊页面与源码

独立首页、标签聚合页和自定义特殊页可按站点开启。404 始终作为系统页面生成。有关配置和实例，请阅读[主题、插件与特殊页面](./extensions.md)。普通文章默认关闭源码面板，也不会输出原文文件。要公开某一篇的完整 Markdown，在该文件顶部加入以下 frontmatter。重新关闭并构建会清理旧的源码文件。

```yaml
---
showSource: true
---
```

## 修改独立首页

编辑默认语言与版本的 `docs/index.md`。它的 `title`（或一级标题）、`description`、`command` 分别控制主标题、简介和可复制命令。正文会渲染在主视觉下方。设置 `showExamples: false` 或 `showNotes: false` 可隐藏对应的内置区域。使用 `docs/introduction.md` 编写手册入口；旧项目只有 `index.md` 时，也会保留原有的 `/introduction.html` 地址。
