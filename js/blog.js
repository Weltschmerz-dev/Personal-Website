// Blog page. blog.html shows the list of posts, blog.html?post=<slug> shows one post.
// The list comes from data/posts.json, the text of a post from content/blog/<slug>.md.

import { renderMarkdown } from "./markdown.js"
import { initializeViewToggle } from "./view-toggle.js"

// blog.html?post=<slug>&embed: the post alone, without header, footer and "All posts".
// The 3D site (3d.weltschmerz.dev) shows it like this next to a photo frame.
if (new URLSearchParams(window.location.search).has("embed")) {
    document.documentElement.classList.add("embed")
}

async function fetchJson(path) {
    const response = await fetch(path)
    if (!response.ok) {
        throw new Error(`Could not load ${path}: HTTP ${response.status}`)
    }
    return response.json()
}

// Shows one of the blocks in blog.html and hides the others.
function show(id) {
    for (const block of document.querySelectorAll("main > *")) {
        block.hidden = block.id !== id
    }
}

function renderPostList(posts) {
    const template = document.querySelector("#blog-post-link-template")
    const list = document.querySelector("#blog-posts")

    // Newest first. ISO dates ("2026-05-05") sort correctly as text.
    const newestFirst = [...posts].sort((a, b) => b.date.localeCompare(a.date))

    document.querySelector("#blog-empty").hidden = posts.length > 0

    for (const post of newestFirst) {
        const item = template.content.cloneNode(true)
        item.querySelector("a").href = `blog.html?post=${encodeURIComponent(post.slug)}`
        item.querySelector(".blog-post-link-title").textContent = post.title
        item.querySelector(".blog-date").textContent = post.date
        item.querySelector(".blog-summary").textContent = post.summary
        list.append(item)
    }
    show("blog-list")
}

async function renderPost(posts, slug) {
    // Only slugs from data/posts.json are fetched, so ?post= can't request other files.
    const post = posts.find((entry) => entry.slug === slug)
    const response = post && (await fetch(`content/blog/${encodeURIComponent(slug)}.md`))
    if (!response || response.status === 404) {
        show("blog-not-found")
        return
    }
    if (!response.ok) {
        throw new Error(`Could not load post ${slug}: HTTP ${response.status}`)
    }

    document.title = `${post.title} | Weltschmerz.dev`
    document.querySelector("#blog-post-title").textContent = post.title
    document.querySelector("#blog-post-date").textContent = post.date
    document.querySelector("#blog-post-body").append(renderMarkdown(await response.text()))
    show("blog-post")
}

async function initializeBlog() {
    try {
        await showBlog()
    } catch (error) {
        console.error(error)
        show("blog-error")
    }
}

async function showBlog() {
    const posts = await fetchJson("data/posts.json")
    const slug = new URLSearchParams(window.location.search).get("post")

    if (slug === null) {
        renderPostList(posts)
    } else {
        await renderPost(posts, slug)
    }
}

initializeViewToggle(Promise.resolve(), { handOverScroll: false })
initializeBlog()
