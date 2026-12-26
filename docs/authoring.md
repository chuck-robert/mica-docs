---
title: 编写文档
type: category
group: 编写文档
order: 1.5
description: 先确定文章地址，再填写元数据、组织章节并选择读者可以查看的内容。
---

## 从源文件确定地址

例如，`docs/guide/button.md` 默认输出为 `guide/button.html`。使用 `[按钮](./guide/button.md#states)` 链接到章节，重命名标题时保留 `{#states}` 即可继续使用原地址。文件名前带点或放在点目录里时，不会作为普通文章发布。

## 一篇文章的最小结构

~~~md
---
title: 按钮
description: 选择普通、主要和禁用状态。
group: 组件
order: 2
tags: [输入, 控件]
---

## 状态 {#states}

提交表单时使用主要按钮。禁用时提供原因。
~~~

`title` 用作页首、导航与搜索结果的标题。省略时取开头的一级标题，再回退到文件名。二级标题划分章节，后续标题可出现在目录中。用 `description` 写一句让读者判断是否要打开该页的话。

## 公开示例的 Markdown

为愿意分享原文的普通文章设置 `showSource: true`。读者在文末展开面板时才请求源码文件。关闭后重新构建，旧原文也会被清理。文章内的代码围栏仍会正常显示。本站的 [Markdown 扩展](markdown-extensions.md) 已开启，可以把示例与原文逐行对照。
