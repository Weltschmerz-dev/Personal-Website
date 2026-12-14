# Personal-Website (2D) — agent instructions

Kyan's personal site, live at **https://weltschmerz.dev**.
The 3D site (`Weltschmerz-dev/personal_website`, `~/code/personal_website`) shows this site on a monitor in a 3D room and is meant to let visitors **read and edit this site's code from inside the 3D site**. That goal drives every rule below.

## Workflow: straight to the default branch

- No issues or PRs needed (Kyan, 14/12). Agents commit and push directly to `master` once the Codex review is clean (or deliberately closed) and verification (screenshots) is green. Every push is a release: check the Pages build and the live site afterwards, and report every push.
- Work in a worktree when more agents run at once, rebase on `origin/master` before pushing; never two writers on the same files.
- Never force-push.

## Hard rules

- **Plain HTML, CSS and JavaScript only.** No framework, no npm, no bundler, no build step, no TypeScript, no CSS preprocessor. What is in the repo is exactly what the browser runs.
- **Simple and readable over clever.** A visitor should understand a file in one read. Prefer small, single-purpose files, clear names, and short functions. No minified or one-line CSS rules.
- **No third-party runtime dependencies** (no CDN scripts or libraries). Google Fonts is the only external resource.
- Content lives in `data/*.json`, not in JS. Markup lives in HTML (`<template>` elements), not in JS strings.
- `master` deploys straight to production (GitHub Pages, branch `master`, path `/`, `CNAME` = `weltschmerz.dev`): every merge is a release.

## Run locally

```bash
python3 -m http.server 8000 --bind 127.0.0.1   # http://127.0.0.1:8000
```

`fetch()` of `data/*.json` needs a server; opening `index.html` via `file://` does not work. Use a hard reload (Ctrl+Shift+R) to bypass the browser cache.

## Layout (current)

| Path | What |
|---|---|
| `index.html` | Single page: header, `#home-section`, `#about-section` (about + project carousel), `#experience-section` (timeline), footer, card templates |
| `css/style.css` | All styles, in sections (base/variables, header, shared layout, home, projects + carousel, experience, footer, responsive). The responsive section is last on purpose: it overrides the rules above it |
| `js/main.js` | Entry point (`<script type="module">`): loads the JSON, highlights the header link, starts the other modules |
| `js/carousel.js` | Project cards + carousel (one `currentIndex`, one `render()`) |
| `js/experience.js` | Experience cards (mini markdown: `**bold**`, `•`/`-`/`*` bullets, blank line = paragraph) |
| `js/name-rotator.js` | Typewriter effect on `.title-name`, names come from `data-title-names="A|B|C"` |
| `data/projects.json` | `title`, `thumbnail_avif`, `thumbnail_webp`, `description`, `cta_url`, `cta_text` (`cta_icon` is not used yet) |
| `data/experiences.json` | `title`, `date`, `description` (mini markdown, see above) |
| `.webignore` | Files hidden from the code editor on the 3D site (gitignore-style subset, no `!`). Add a line here to keep a file out of what visitors see; it does not affect the live site |
| `public/assets/` | Images, always as an `.avif` + `.webp` pair |

## Known mess (cleanup targets)

- Social icons are inlined SVGs in `index.html` with inline `style`.
- Templates use `id`s (`#project-card-title`, …) that get cloned, so the DOM ends up with duplicate ids; the project template is a loose `<li>` outside a list; the carousel `<ul>` directly contains `<svg>` and `<div>`.
- `data/projects.json` is mostly `WIP` / lorem ipsum placeholders.

These are tracked as issues #2, #4 and #5.

## Blog

Posts are Markdown files rendered in the browser (`js/markdown.js`), no build step. To add a post:

1. Create `content/blog/<slug>.md`. No front matter and no repeated title; start with the text, use `##` for sections. Images go under `public/assets/blog/` as a single `.webp` (the renderer takes one `src`, so no `.avif` pair here); strip EXIF (`magick … -strip`) so no location data is published.
2. Add one entry to `data/posts.json`: `slug`, `title`, `date` (YYYY-MM-DD), `summary`.

`blog.html` lists the posts, `blog.html?post=<slug>` shows one. The renderer shows raw HTML as text and only allows http(s), relative and `#` URLs. Keep `.nojekyll` in the repo root so GitHub Pages serves the `.md` files unchanged.

## Branches

- Only `master`. The old `feature/extra-projects` (npm build, conflicts with the no-build rule) is kept as tag `archive/feature-extra-projects`.

## Conventions

- 4-space indentation, no semicolons in JS (match the existing style), `const`/`let`, `async`/`await`.
- Commit messages: short, imperative, English.
- After a visual change: check desktop and mobile widths (breakpoints currently at 400, 700, 900, 1150, 1200 and 1600px).
