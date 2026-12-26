---
tags: [Markdown, 组件]
title: 组件语法
description: 把 mica-ui 的文档组件写成 Markdown，让示例和读者看到的源码保持一致。
group: 编写文档
iconColor: random
icon: i-type
order: 2
---

## 从一段说明选择组件

读者只需要复制命令时，使用代码围栏；需要点击或输入时，选 `demo` 或 `example`；要同时调节多个属性时，选 `playground`。三个容器的第一个围栏都必须标明 `html` 或 `vue`。Vue 示例在构建时编译，所以模板语法错误会在终端定位到对应的 Markdown 文件。

## 组件对照

| 原组件 | Markdown 写法 |
| --- | --- |
| DocsArticle | YAML 页首信息，或文件开头的一级标题 |
| DocsSection | 二级标题和随后的说明段落 |
| DocsCode | 带语言名的代码围栏，自动高亮并提供复制按钮 |
| DocsDemo / DocsExample | `::: demo 标题` 或 `::: example 标题`，首个 HTML 或 Vue 围栏同时生成预览与源码 |
| DocsApiTable | `::: api 标题` 内写标准 Markdown 表格 |
| DocsA11y | `::: a11y 标题` 内写操作说明 |

## 可运行的代码预览

下面是示例的完整写法。HTML 围栏可以同时包含样式和浏览器 JavaScript。将围栏语言换成 vue 即可直接编译 Vue 单文件组件。可以从 `@stearsoft/mica-ui` 导入原版组件。

~~~~md
::: demo 点击试试
```html
<button onclick="this.textContent='已确认 ✓'">确认</button>
```
:::
~~~~

::: demo 点击试试
```html
<button onclick="this.textContent='已确认 ✓'">确认</button>
```
:::

完整的属性面板示例见[在线调试](playground.md)。

## API 与无障碍 {#api}

::: api 页面字段
| 字段 | 类型 | 作用 |
| --- | --- | --- |
| title | string | 设置页面标题 |
| description | string | 显示在页首和搜索结果 |
| group | string | 设置侧栏分组 |
| order | number | 决定侧栏顺序 |
| icon | string | 侧栏和搜索结果的 Mica 图标名 |
| status | string | 文章状态徽章的文字，默认「稳定」 |
| statusVariant | string | 状态徽章颜色，如 success 或 warning |
:::

::: a11y 键盘操作
- 使用 Tab 切换焦点。
- 使用 Ctrl K 或 ⌘ K 打开搜索，Esc 关闭。
:::

## 提示与折叠

用 `::: tip 标题`、`::: warning 标题` 或 `::: details 标题` 开始一个块，另起一行用 `:::` 结束。

::: details 查看嵌套写法
把补充说明、长参数表或逐步推导放进折叠面板。默认仅呈现标题，展开后可阅读这里的 **强调文字** 与[代码示例](playground.md)。
:::

## 列表与待办

普通有序、无序列表使用 MicaList，勾选项使用 MicaTodoList。阅读时可以勾选；初始状态取自 Markdown。裸方框和带短横线的 GFM 写法均可使用。

[ ] 编写示例\
[x] 检查排版\
[ ] 发布手册

~~~md
[ ] TODO1\
[ ] TODO2\
[ ] TODO3\
[ ] TODO4
~~~
