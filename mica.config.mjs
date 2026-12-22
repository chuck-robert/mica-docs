export default {
  title: 'Mica Docs',
  version: '0.3.0',
  site: process.env.SITE_URL || 'http://localhost:4173',
  base: '/',
  home: { description: '用 Markdown 编写组件指南、图解和交互示例，一次构建即可发布静态文档站。' },
  defaultLocale: 'zh-CN',
  fallbackLocale: 'zh-CN',
  locales: [{ id: 'zh-CN', label: '简体中文', dir: '.' }, { id: 'en', label: 'English', dir: 'en' }],
  versions: [{ id: 'current', label: '最新版', dir: '.' }, { id: 'v1', label: '0.1 快照', dir: 'v1' }],
  menu: [{ label: '手册', children: [{ label: '快速开始', href: '/quick-start.html' }, { label: '配置', children: [{ label: '导航与版本', href: '/site-options.html' }] }] }],
  theme: 'system',
  themeDir: './theme',
  logo: 'folio',
  sidebarBrand: { subtitle: '开发者手册' },
  specialPages: { home: true, tags: true, resources: true },
  stickers: { mica: '/stickers/mica.svg' }
}
