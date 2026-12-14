// The "2D | 3D" switch in the header, and the scroll hand-over with the 3D site.
//
// The 3D site shows this page on a monitor 1920px wide, so a pixel offset would land somewhere
// else there (and on a phone). The position is handed over as "<section id>:<fraction>": the
// section at the top of the view and how far it is scrolled into it, e.g. "about-section:0.42".
//
// - 3D link: goes to the 3D site with ?from=2d&scroll=<position>. The 3D site first shows this
//   page at that position, then flies out of the monitor it is shown on.
// - ?scroll=<position>: the 3D site sends visitors back with it. Restore that position once the
//   content is in, then drop the parameter from the URL.
// - Inside an iframe (the 3D site) this page tells the parent its position
//   ({type: "weltschmerz:scroll", position}), so going back lands where the visitor was. There
//   the switch is hidden (html.is-framed): the 3D site has its own.

const threeDOrigin = "https://3d.weltschmerz.dev"
const scrollMessageDelay = 150
const positionPattern = /^([a-z0-9-]{1,40}):(\d{1,2}(\.\d{1,4})?)$/

const isInFrame = window.self !== window.top

// Reports to the 3D site only start once the content is in and ?scroll= is restored.
let isReporting = false
let lastReported = null

// Only the home page is what the 3D monitor shows, so only there the 3D site can start from
// the same view. Other pages (the blog) just link to the 3D site.
let handsOverScroll = true

function sections() {
    return [...document.querySelectorAll("main > section[id]")]
}

// Where a section starts in the document. The first one counts from the very top, so the top
// of the page stays the top (whatever the header does).
function sectionStart(section, index) {
    return index === 0 ? 0 : section.getBoundingClientRect().top + window.scrollY
}

function currentPosition() {
    const all = sections()
    if (all.length === 0) {
        return null
    }
    const index = Math.max(0, all.findLastIndex((section, i) => sectionStart(section, i) <= window.scrollY + 1))
    const atTop = all[index]
    const height = Math.max(atTop.offsetHeight, 1)
    const fraction = Math.max(0, (window.scrollY - sectionStart(atTop, index)) / height)
    return `${atTop.id}:${Number(Math.min(fraction, 99).toFixed(4))}`
}

function scrollToPosition(position) {
    const match = positionPattern.exec(position || "")
    const all = sections()
    const index = match ? all.findIndex((section) => section.id === match[1]) : -1
    if (index < 0) {
        return
    }
    const section = all[index]
    const top = sectionStart(section, index) + Number(match[2]) * section.offsetHeight
    // "instant": the stylesheet sets smooth scrolling for everything.
    window.scrollTo({ top: Math.round(top), behavior: "instant" })
}

function removeScrollParameter() {
    const url = new URL(window.location.href)
    if (!url.searchParams.has("scroll")) {
        return
    }
    url.searchParams.delete("scroll")
    history.replaceState(history.state, "", url)
}

function threeDUrl() {
    const position = handsOverScroll ? currentPosition() : null
    if (!position) {
        return `${threeDOrigin}/`
    }
    return `${threeDOrigin}/?from=2d&scroll=${encodeURIComponent(position)}`
}

// The message only holds a scroll position, nothing private, so any parent may read it
// ("*"): the 3D site checks where it comes from.
// Only changes are reported: the scroll event of restoring ?scroll= is not the visitor's.
function postPosition() {
    const position = currentPosition()
    if (isInFrame && isReporting && handsOverScroll && position && position !== lastReported) {
        lastReported = position
        window.parent.postMessage({ type: "weltschmerz:scroll", position }, "*")
    }
}

function initializeLinks() {
    const link2d = document.querySelector("[data-view-2d]")
    const link3d = document.querySelector("[data-view-3d]")
    if (!link2d || !link3d) {
        return
    }

    if (isInFrame) {
        document.documentElement.classList.add("is-framed")
        return
    }

    // Kept up to date on scroll too, so "open in new tab" also carries the position.
    link3d.href = threeDUrl()
    link3d.addEventListener("click", () => {
        link3d.href = threeDUrl()
    })
    link2d.addEventListener("click", (event) => event.preventDefault())
}

function watchScroll() {
    const link3d = document.querySelector("[data-view-3d]")
    let timer = null

    window.addEventListener("scroll", () => {
        if (timer !== null) {
            return
        }
        timer = setTimeout(() => {
            timer = null
            postPosition()
            if (link3d && !isInFrame) {
                link3d.href = threeDUrl()
            }
        }, scrollMessageDelay)
    }, { passive: true })
}

// `contentReady` resolves once the page has its full height (the JSON content is rendered).
// `handOverScroll: false` for pages the 3D monitor does not show.
export async function initializeViewToggle(contentReady, { handOverScroll = true } = {}) {
    handsOverScroll = handOverScroll
    initializeLinks()
    watchScroll()

    // The first message also tells the 3D site the page is ready: only once it has its content
    // and the position is restored.
    await contentReady
    scrollToPosition(new URLSearchParams(window.location.search).get("scroll"))
    removeScrollParameter()
    isReporting = true
    postPosition()
}
