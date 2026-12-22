---
tags: [Guide]
title: Mica Docs Handbook
description: Write Markdown, embed interactive Vue examples, and publish standalone HTML pages.
icon: i-layers
---
## Create a site

Run `mica-docs init my-docs`, enter the new directory, and run `mica-docs dev`. Open the local URL printed by the CLI.

## Publish

Set your production origin in `mica.config.mjs` and run `mica-docs build`. Deploy the contents of `dist/`, including the generated sitemap and the author-maintained robots.txt and llms.txt.

## Read another edition

Use the language and version controls above. They open the matching article when available and the selected handbook’s home page otherwise.
