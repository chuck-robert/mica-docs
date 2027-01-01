# Mica Docs

A standalone Markdown static site generator extracted from mica-ui. It supports interactive Vue examples, code groups, math, Mermaid diagrams, and galleries. The build output can be deployed directly to any static server.

**English** · [简体中文](https://github.com/chuck-robert/mica-docs/blob/main/README.zh-CN.md) · [繁體中文](https://github.com/chuck-robert/mica-docs/blob/main/README.zh-TW.md)

![Mica Docs home page with Markdown-authored home sections](https://raw.githubusercontent.com/chuck-robert/mica-docs/main/screenshots/homepage.png)

## Install and use

Requires Node.js 22.12 or newer. Install the CLI in your project and run the interactive initializer:

```sh
npm install @stearsoft/mica-docs
npx mica-docs init
npm run docs:dev
```

`init` first asks for the wizard language: English by default, with Simplified Chinese and Traditional Chinese available. It then asks for the config directory, Markdown source directory, site title, site description, default color scheme, whether to add `dev`, `build`, and `preview` scripts to `package.json`, and the script prefix. Press Enter to accept the gray default value. Defaults are `mica.config.mjs`, `docs`, and a `docs` script prefix. Use `--yes` to accept every default without prompting, `--force` to overwrite an existing config, and `--lang en|zh-CN|zh-TW` to choose the language directly. Existing Markdown files are kept; an existing config file is confirmed before overwriting.

You can also create a standalone site: run `npx @stearsoft/mica-docs init my-docs` in an empty directory, or run `mica-docs init my-docs` after a global install. A locally installed `mica-docs` is not on the system PATH; use `npm run docs:dev` or `npx mica-docs` after initialization. The default port is 5173; use `--port 5180` to change it.

## Local development

The following commands are for maintaining this repository's source:

```sh
npm ci
npm run dev
npm run build
npm run preview
```

`docs/` is the manual written with this tool. Read [Quick start](https://github.com/chuck-robert/mica-docs/blob/main/docs/quick-start.md), [Component syntax](https://github.com/chuck-robert/mica-docs/blob/main/docs/writing.md), [Rich content](https://github.com/chuck-robert/mica-docs/blob/main/docs/media.md), and [Site configuration](https://github.com/chuck-robert/mica-docs/blob/main/docs/configuration.md). `npm pack` creates an installable CLI package; after installing it, run `mica-docs init` in your project.

The docs shell, search, articles, demos, component library, icons, and styles come from mica-ui 0.2.0 (Apache-2.0), with source in [src/theme](https://github.com/chuck-robert/mica-docs/tree/main/src/theme). The Markdown compiler maps articles to these Vue components and prerenders every page at build time. See the [online playground](https://github.com/chuck-robert/mica-docs/blob/main/docs/playground.md) for the Markdown usage of the original button property panel.

[Navigation, locales, and versions](https://github.com/chuck-robert/mica-docs/blob/main/docs/site-options.md) covers multilingual directories, historical versions, category pages, covers, and reader options.

## Site configuration and plugins

The files `home.md`, `header.md`, `footer.md`, `menu.md`, and `404.md` in `docs/.config/` configure the corresponding regions. You can write Markdown content and add `js mica:mount` fences for animations and interactions. See [Regions](https://github.com/chuck-robert/mica-docs/blob/main/docs/regions.md).

Place ES modules with a default export in `docs/.plugins/` to load them. They can register Markdown-it rules, asynchronously transform sources, or extend frontmatter for specific languages. Read the [Plugin guide](https://github.com/chuck-robert/mica-docs/blob/main/docs/plugin-guide.md) and [Plugin API](https://github.com/chuck-robert/mica-docs/blob/main/docs/plugin-api.md).

## Home page and source

Edit `docs/index.md` to change the standalone home page's title, introduction, and body. The manual entry is `docs/introduction.md`, available at `/introduction.html`.

Source viewing is off by default for regular articles. Set `showSource: true` in an article's frontmatter when readers should be able to view its Markdown. The build only outputs source files for articles with this option enabled.

## Screenshots

![Code groups, diff highlighting, and snippet imports in Markdown documentation](https://raw.githubusercontent.com/chuck-robert/mica-docs/main/screenshots/markdown.png)

<img src="https://raw.githubusercontent.com/chuck-robert/mica-docs/main/screenshots/mobile-404.png" alt="Mobile 404 page with documentation search" width="300">

For galleries, Mermaid, tags, image optimization, exports, and feeds, see [Publishing](https://github.com/chuck-robert/mica-docs/blob/main/docs/publishing.md).
