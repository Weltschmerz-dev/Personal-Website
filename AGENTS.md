# Personal-Website (2D) — agent instructions

Kyan's personal site, live at **https://weltschmerz.dev**.
The 3D site (`Weltschmerz-dev/personal_website`, `~/code/personal_website`) shows this site on a monitor in a 3D room and is meant to let visitors **read and edit this site's code from inside the 3D site**. That goal drives every rule below.

## Workflow: issues → PRs → Kyan approves

- Work is tracked as GitHub issues. **Only pick up an issue labelled `approved`** (Kyan sets it).
- One issue = one branch = one PR, based on the default branch (no stacked PRs). Link the issue (`Closes #n`).
- Kyan reviews and merges. Agents never merge, never push to the default branch, never force-push.
- New ideas or problems found along the way: propose a new issue instead of widening the PR.

## Hard rules

- **Plain HTML, CSS and JavaScript only.** No framework, no npm, no bundler, no build step, no TypeScript, no CSS preprocessor. What is in the repo is exactly what the browser runs.
- **Simple and readable over clever.** A visitor should understand a file in one read. Prefer small, single-purpose files, clear names, and short functions. No minified or one-line CSS rules.
- **No third-party runtime dependencies** (no CDN scripts or libraries). Google Fonts is the only external resource.
- Content lives in `data/*.json`, not in JS. Markup lives in HTML (`<template>` elements), not in JS strings.
- `master` deploys straight to production (GitHub Pages, branch `master`, path `/`, `CNAME` = `weltschmerz.dev`): every merge is a release.

## Run locally

```bash
python3 serve.py   # http://127.0.0.1:8000
```

`fetch()` of `data/*.json` needs a server; opening `index.html` via `file://` does not work. On localhost, `js/data.js` skips the cache for JSON and thumbnails.

## Layout (current)

| Path | What |
|---|---|
| `index.html` | Single page: header, `#home-section`, `#about-section` (about + project carousel), `#experience-section` (timeline), footer, card templates |
| `css/*.css` | Styles split by section (`base`, `header`, `layout`, `home`, `about`, `experience`, `footer`, `layout-responsive`), loaded in that order from `index.html` (order matters for the cascade); CSS variables in `base.css` |
| `js/main.js` | Page init (ES module entry point), imports the other modules |
| `js/header.js`, `js/projects.js`, `js/experience.js`, `js/data.js` | Header highlight; project cards + carousel (FLIP animation); experience rendering (mini markdown: `**bold**`, `•`/`-`/`*` bullets, blank line = paragraph); JSON loading + local-dev cache helpers |
| `js/name-rotator.js` | Typewriter effect on `.title-name`, names come from `data-title-names="A|B|C"` |
| `data/projects.json` | `title`, `thumbnail_avif`, `thumbnail_webp`, `thumbnail_url` (fallback), `description`, `cta_url`, `cta_icon`, `cta_text` |
| `data/experiences.json` | `title`, `date`, `description` (mini markdown, see above) |
| `icons/` | SVG icons (currently unused: the same SVGs are inlined in `index.html`) |
| `public/assets/` | Images, always as an `.avif` + `.webp` pair |
| `serve.py` | Local static server |

## Known mess (cleanup targets)

The site works, but the code is not yet in the shape the 3D "edit the code" feature needs:

- Social icons are inlined SVGs in `index.html` with inline `style`, while `icons/` holds the same files.
- Templates use `id`s (`#project-card-title`, …) that get cloned, so the DOM ends up with duplicate ids; the project template is a loose `<li>` outside a list; the carousel `<ul>` directly contains `<svg>` and `<div>`.
- `style.css` is one large file with mixed concerns, repeated media queries for the same breakpoints, and a minified `#mouse-scroll` block with vendor prefixes.
- The carousel logic in `main.js` (index arithmetic around a midpoint, hidden divider elements, ghost clones) is the most complex part of the site and the hardest to read.
- Hand-typed cache-busting query strings on `style.css` / `*.js` in `index.html`.
- `data/projects.json` is mostly `WIP` / lorem ipsum placeholders.

These are tracked as issues #1–#5.

## Branches

- `master`: live.
- `feature/extra-projects`: 4 commits not on `master` (extra projects, `js/` folder, a `package.json` and `scripts/build-blog.js`). The npm/build part conflicts with the no-build rule above; ask Kyan before reusing it.

## Conventions

- 4-space indentation, no semicolons in JS (match the existing style), `const`/`let`, `async`/`await`.
- Commit messages: short, imperative, English.
- After a visual change: check desktop and mobile widths (breakpoints currently at 400, 700, 900, 1150, 1200 and 1600px).
