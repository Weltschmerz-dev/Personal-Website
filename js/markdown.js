// A small Markdown renderer for blog posts. Not CommonMark-complete on purpose.
//
// Supported: # ## ### headings, paragraphs, **bold**, *italic*, `inline code`,
// ``` fenced code blocks, [links](url), ![images](url), - unordered and 1. ordered
// lists, > blockquotes and --- horizontal rules.
//
// Safety: the output is built with DOM nodes and textContent, never innerHTML, so
// HTML in the input is shown as text instead of being run. Link and image URLs
// may only be http(s), relative or "#..." (no javascript:, data:, ...).
// Images must be on this site (relative URLs), links may point anywhere.
//
// Usage: container.append(renderMarkdown(text))

const HEADING = /^(#{1,3})\s+(.*)$/
const RULE = /^(-{3,}|\*{3,}|_{3,})\s*$/
const FENCE = /^```/
const QUOTE = /^>\s?(.*)$/
const BULLET = /^[-*+]\s+(.*)$/
const NUMBERED = /^\d+[.)]\s+(.*)$/

export function renderMarkdown(markdown) {
    const fragment = document.createDocumentFragment()
    const lines = markdown.replace(/\r\n?/g, "\n").split("\n")
    let i = 0

    while (i < lines.length) {
        const line = lines[i]

        if (line.trim() === "") {
            i++
        } else if (FENCE.test(line)) {
            const code = []
            i++ // skip the opening fence
            while (i < lines.length && !FENCE.test(lines[i])) {
                code.push(lines[i++])
            }
            i++ // skip the closing fence
            fragment.append(makeCodeBlock(code.join("\n")))
        } else if (HEADING.test(line)) {
            const [, hashes, text] = line.match(HEADING)
            const heading = document.createElement(`h${hashes.length}`)
            appendInline(heading, text)
            fragment.append(heading)
            i++
        } else if (RULE.test(line)) {
            fragment.append(document.createElement("hr"))
            i++
        } else if (QUOTE.test(line)) {
            const inner = []
            while (i < lines.length && QUOTE.test(lines[i])) {
                inner.push(lines[i++].match(QUOTE)[1])
            }
            const quote = document.createElement("blockquote")
            quote.append(renderMarkdown(inner.join("\n"))) // a quote can contain any block
            fragment.append(quote)
        } else if (BULLET.test(line) || NUMBERED.test(line)) {
            const pattern = BULLET.test(line) ? BULLET : NUMBERED
            const items = []
            const start = Number(line.match(/^\d+/)) // an ordered list may start at any number (only used for <ol>)
            // Each marker line starts an item; other non-blank lines continue the previous one.
            while (i < lines.length && lines[i].trim() !== "" && !startsOtherBlock(lines[i], pattern)) {
                const match = lines[i].match(pattern)
                if (match) {
                    items.push(match[1])
                } else {
                    items[items.length - 1] += ` ${lines[i].trim()}`
                }
                i++
            }
            fragment.append(makeList(pattern === BULLET ? "ul" : "ol", items, start))
        } else {
            const text = []
            while (i < lines.length && lines[i].trim() !== "" && !startsOtherBlock(lines[i], null)) {
                text.push(lines[i++].trim())
            }
            const paragraph = document.createElement("p")
            appendInline(paragraph, text.join(" "))
            fragment.append(paragraph)
        }
    }

    return fragment
}

// True if this line begins a block, so it ends the paragraph or list above it.
// `listPattern` is the marker of the list we are in (its own items do not end it).
function startsOtherBlock(line, listPattern) {
    if (listPattern !== BULLET && BULLET.test(line)) return true
    if (listPattern !== NUMBERED && NUMBERED.test(line)) return true
    return HEADING.test(line) || RULE.test(line) || FENCE.test(line) || QUOTE.test(line)
}

function makeCodeBlock(code) {
    const pre = document.createElement("pre")
    const inner = document.createElement("code")
    inner.textContent = code
    pre.append(inner)
    return pre
}

function makeList(tag, items, start) {
    const list = document.createElement(tag)
    if (tag === "ol") list.start = start
    for (const item of items) {
        const listItem = document.createElement("li")
        appendInline(listItem, item)
        list.append(listItem)
    }
    return list
}

// One regex finds the earliest inline element. Groups:
// 1 code | 2,3 image alt + url | 4,5 link text + url | 6 bold | 7 italic
// A URL has no spaces and may contain one level of (parentheses): ((?:[^()\s]|\([^()\s]*\))+)
const INLINE =
    /`([^`]+)`|!\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)\)|\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)|\*\*(.+?)\*\*|\*(.+?)\*/

// Appends `text` to `parent`, turning inline Markdown into elements.
function appendInline(parent, text) {
    while (text !== "") {
        const match = INLINE.exec(text)
        if (!match) {
            parent.append(text)
            return
        }
        parent.append(text.slice(0, match.index)) // plain text before the match
        parent.append(makeInline(match))
        text = text.slice(match.index + match[0].length)
    }
}

function makeInline(match) {
    const [, code, imageAlt, imageUrl, linkText, linkUrl, bold, italic] = match

    if (code !== undefined) {
        const element = document.createElement("code")
        element.textContent = code
        return element
    }
    if (imageUrl !== undefined) {
        if (!isSafeUrl(imageUrl) || isExternalUrl(imageUrl)) return document.createTextNode(imageAlt)
        const image = document.createElement("img")
        image.src = imageUrl
        image.alt = imageAlt
        return image
    }
    if (linkUrl !== undefined) {
        if (!isSafeUrl(linkUrl)) return document.createTextNode(linkText)
        const link = document.createElement("a")
        link.href = linkUrl
        appendInline(link, linkText)
        return link
    }
    const element = document.createElement(bold !== undefined ? "strong" : "em")
    appendInline(element, bold !== undefined ? bold : italic)
    return element
}

// Images must live on this site (public/assets/blog/), so readers' browsers never contact other hosts.
function isExternalUrl(url) {
    return /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url.replace(/[\u0000-\u0020]/g, ""))
}

// Allows http(s), relative and "#..." URLs. Anything else with a scheme
// (javascript:, data:, vbscript:, ...) is refused.
function isSafeUrl(url) {
    // Browsers ignore control characters and spaces inside a scheme ("java\tscript:"), so drop them first.
    const cleaned = url.replace(/[\u0000- ]/g, "")
    const scheme = cleaned.match(/^([a-z][a-z0-9+.-]*):/i)
    return !scheme || scheme[1].toLowerCase() === "http" || scheme[1].toLowerCase() === "https"
}
