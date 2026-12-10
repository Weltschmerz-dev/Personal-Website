# Personal-Website (2D) — agent instructions

Kyan's personal site, live at **https://weltschmerz.dev**.
The 3D site (`Weltschmerz-dev/personal_website`, `~/code/personal_website`) shows this site on a monitor in a 3D room and is meant to let visitors **read and edit this site's code from inside the 3D site**. That goal drives every rule below.

## Workflow: issues → PRs → Kyan approves

- Work is tracked as GitHub issues. **Only pick up an issue labelled `approved`** (Kyan sets it).
- One issue = one branch = one PR, based on the default branch (no stacked PRs). Link the issue (`Closes #n`).
- Merging: the orchestrating agent may merge a PR once the last Codex round is clean (or deliberately closed) and verification is green, then checks the Pages build and the live site (Kyan, 7/12). Never push directly to `master`, never force-push.
- New ideas or problems found along the way: propose a new issue instead of widening the PR.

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

1. Create `content/blog/<slug>.md`. No front matter and no repeated title; start with the text, use `##` for sections. Images go under `public/assets/blog/`.
2. Add one entry to `data/posts.json`: `slug`, `title`, `date` (YYYY-MM-DD), `summary`.

`blog.html` lists the posts, `blog.html?post=<slug>` shows one. The renderer shows raw HTML as text and only allows http(s), relative and `#` URLs. Keep `.nojekyll` in the repo root so GitHub Pages serves the `.md` files unchanged.

## Branches

- `master`: live.
- `feature/extra-projects`: 4 commits not on `master` (extra projects, `js/` folder, a `package.json` and `scripts/build-blog.js`). The npm/build part conflicts with the no-build rule above; ask Kyan before reusing it.

## Conventions

- 4-space indentation, no semicolons in JS (match the existing style), `const`/`let`, `async`/`await`.
- Commit messages: short, imperative, English.
- After a visual change: check desktop and mobile widths (breakpoints currently at 400, 700, 900, 1150, 1200 and 1600px).
