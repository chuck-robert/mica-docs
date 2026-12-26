---
title: Mica Docs Handbook
description: Create a static manual with interactive examples and configurable site regions.
group: Guide
tags: [Guide]
---

## Start a project

Install the packed CLI, run `mica-docs init my-docs`, then run `mica-docs dev` inside the new directory. Edit `docs/index.md` to change the landing content. A translated manual starts in its locale directory, such as `docs/en/index.md`.

## Configure the site

Store header links in `docs/.config/header.md` and put a default-exported JavaScript plugin in `docs/.plugins/`. Each region can include one client mount function for interaction. An article can opt into publishing its Markdown source with `showSource: true`.

## Publish a version

Run `mica-docs build` and serve the entire output directory. Open the English HTML directly and switch editions using the menu. Give translated pages the same frontmatter `key` when their file names differ.
