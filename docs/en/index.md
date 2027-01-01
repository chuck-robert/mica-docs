---
title: Mica Docs Handbook
description: Create a static manual with interactive examples and configurable site regions.
group: Guide
tags: [Guide]
---

## Start a project

Install the CLI, run `npx mica-docs init`, answer the interactive questions, and start the site with `npm run docs:dev`. The wizard first asks for the language (English by default, with Simplified Chinese and Traditional Chinese available), then asks for the config directory, Markdown source directory, site title and description, color scheme, and npm script prefix. Edit `docs/index.md` to change the landing content. A translated manual starts in its locale directory, such as `docs/en/index.md`.

## Configure the site

Store header links in `docs/.config/header.md` and put a default-exported JavaScript plugin in `docs/.plugins/`. Each region can include one client mount function for interaction. An article can opt into publishing its Markdown source with `showSource: true`.

## Publish a version

Run `npm run docs:build` and serve the entire output directory. Open the English HTML directly and switch editions using the menu. Give translated pages the same frontmatter `key` when their file names differ.
