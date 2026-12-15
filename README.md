# jimbobiss.github.io

James Hearn's personal site: articles first, projects second. Built with [Astro](https://astro.build), deployed to GitHub Pages.

## Run it locally

```sh
npm install
npm run dev       # http://localhost:4321, drafts included
npm run build     # type-check and build to dist/
npm run preview   # serve the production build
```

## Write an article

Add a Markdown file to `src/content/writing/`. The file name becomes the URL, so `my-post.md` is published at `/writing/my-post/`.

```md
---
title: My article
description: One or two sentences, shown in lists and link previews.
date: 2027-01-15
tags: [Software, AI]
draft: true        # visible in `npm run dev` only; set to false to publish
# cover: ./photo.jpg   # optional; put the image next to the .md file
---

Write here.
```

Projects work the same way in `src/content/projects/`. See the README there for the extra fields.

## Cover art

Any article or project without a `cover` gets a generated contour map, seeded from its file name, so the same file always draws the same map. The generator is `src/lib/art.ts`: seeded value noise plus a few Gaussian "hills", traced with marching squares and drawn as inline SVG at build time, so it costs no client-side JavaScript. The homepage's "Draw another" button runs the same code in the browser.

## Where things live

| Path | What |
| --- | --- |
| `src/site.ts` | All the site's own wording: name, menu, links, home page, page intros, footer, 404 |
| `src/styles/global.css` | All styles; theme colours are the variables at the top |
| `src/pages/` | Routes: home, writing, projects, RSS, 404 |
| `src/layouts/` | Page shell and article layout |
| `src/components/` | Header, footer, article and project lists, `ContourArt` |

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages. One-time setup: in the repository's **Settings → Pages**, set **Source** to **GitHub Actions**.
