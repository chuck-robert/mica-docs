---
title: 导航、语言与版本
description: 通过目录和稳定的页面标识，把侧栏、搜索、语言与历史版本关联起来。
group: 站点设置
tags: [站点设置]
---

## 建立两个版本与两个语言

~~~js
export default {
  locales: [{id:'zh-CN', dir:'.'}, {id:'en', dir:'en', label:'English'}],
  versions: [{id:'current', dir:'.'}, {id:'v1', dir:'v1'}],
  defaultVersion:'current', defaultLocale:'auto', fallbackLocale:'zh-CN'
}
~~~

源目录依次拼接版本与语言目录，四个入口分别位于 `docs/index.md`、`docs/en/index.md`、`docs/v1/index.md` 和 `docs/v1/en/index.md`。默认组合使用根路径，其他组合输出到相应前缀。打开明确指定的语言链接会进入该语言；从首页进入手册时会参考已保存的语言、浏览器偏好及回退语言。

默认的 `defaultLocale: 'auto'` 先采用读者手动选择，再按浏览器语言偏好匹配可用译本，最后选用 `fallbackLocale`。例如浏览器为 en-GB、站点提供 en，首页的「阅读文档」会进入英文手册。在语言菜单选择「跟随浏览器」可以重置手动选择。要为新读者指定固定语言，将 `defaultLocale` 设为已配置的语言 ID，例如 `'zh-CN'`。旧配置值 `'system'` 仍可使用。

## 让同一篇文章能够切换

相对文件名相同时自动配对。翻译版采用不同文件名时，在两篇页首都写 `key: button-guide`。切换语言或版本后，系统查找同 key 的页面，缺页时打开目标组合的手册入口。可打开英文介绍再切换历史版来验证。

## 控制阅读顺序

`group` 确定侧栏分组，`order` 决定组内顺序。`type: category` 创建分组介绍页，并自动列出该组文章。搜索限定在当前版本与语言；点击命中项可以直达相应的正文位置。手机菜单里提供同一套语言和版本选项。

| 配置 | 效果 |
| --- | --- |
| `pagination: false` | 收起上一篇、下一篇 |
| `readingTime: false` | 收起页首预计阅读时间 |
| `readingProgress: false` | 收起目录下方阅读进度 |
| `theme: 'system'` | 初次访问跟随系统，读者手动选择后记住偏好 |
| `flatRoutes: true` | 当前语言和版本下按文件名生成 HTML |

## 分类页面

侧边栏中的分类名称和文章面包屑中的分类名称都可以点击。默认打开当前语言、当前版本下该分类的文章列表。想在列表前写一段介绍，可以新建 Markdown 文件，使用下面的 frontmatter，再在正文中编写介绍。

~~~yaml
---
type: category
group: 入门
title: 入门
---
~~~

此时点击「入门」就会打开这份文档。侧栏只显示一次分类入口，下面直接排列文章。

## 丰富页首

~~~yaml
---
title: 安装
cover: /covers/mica.svg
coverAlt: Mica 封面
icon: i-gear
iconColor: random
updatedAt: '2026-12-20'
---
~~~

`iconColor` 可指定颜色或使用稳定的随机色。更新时间优先采用作者提供的值，然后尝试文件最近的 Git 提交时间，最后采用文件修改时间。自定义[菜单与首页](regions.md)和[侧栏品牌](extensions.md)各有独立配置。
