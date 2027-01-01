---
title: 配置与部署
description: 在域名根目录或子路径部署相同的静态产物，并检查索引、订阅与错误页。
group: 站点设置
tags: [站点设置]
---

## 选择生产地址

假设最终地址是 `https://docs.example.org/manual/`，在项目根目录的 `mica.config.mjs` 配置：

~~~js
export default {
  title: '团队手册', site: 'https://docs.example.org', base: '/manual/',
  srcDir: 'docs', publicDir: 'public', outDir: 'dist',
  tocDepth: 3, accent: '#4263eb'
}
~~~

`site` 决定 canonical、Open Graph、RSS 和站点地图中的域名。`base` 决定资源和链接前缀，根目录用 `/`，子路径必须以斜线开头和结尾。源目录、公共目录和输出目录应分开。菜单、页头和页脚的写法见[区域配置](regions.md)。

## 指定配置文件位置

默认读取项目根目录的 `mica.config.mjs`。初始化时选择了其他配置目录，生成的 npm 脚本会自动带上 `--config`；手动运行时也可以指定文件或目录：

~~~sh
npx mica-docs dev --config config/mica.config.mjs
npx mica-docs build --config config
~~~

`--config` 接受 `.mjs` 或 `.js` 文件路径，也接受目录（自动追加 `mica.config.mjs`）。配置里的 `srcDir`、`publicDir`、`outDir` 等相对路径仍以运行命令的项目目录为基准。显式指定的配置文件不存在时，构建会报错并给出路径。

## 构建后检查哪些文件

| 文件 | 应检查的内容 |
| --- | --- |
| `index.html`、`introduction.html` | 一个打开独立首页，一个打开手册 |
| `404.html` | 托管平台以 HTTP 404 返回此页面 |
| `_mica/` | 客户端、代码高亮数据、图标和字体随 HTML 一起部署 |
| `sitemap.xml`、`rss.xml` | 域名及路径与生产网址一致 |
| `robots.txt`、`llms.txt` | 从 public 同名文件复制的人工维护内容 |

## 验证一次子路径发布

运行 `npm run docs:build` 和 `npm run docs:preview`。从终端给出的带前缀地址进入，直接刷新一篇深层文章，展开代码示例，再打开不存在的路径。上传整个输出目录到该前缀下。手动编辑源文件后重新构建，避免把修改只留在下次构建会替换的目录里。

## 常见问题

- 页面能打开但图标或脚本 404：检查 `base` 是否包含真实部署目录，并确认 `_mica/` 已上传。
- 链接指向 localhost：设置 `site` 后重新生成产物，检查 HTML 的 canonical 与 RSS。
- 扁平路由重名：修改源文件名或关闭 `flatRoutes`，构建错误会列出冲突路径。
- 输出目录已有其他文件：使用专属的空目录。成功构建后工具会维护自己的输出标记。
