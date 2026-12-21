import { renderExperiences } from "./experience.js"
import { initializeCarousel } from "./carousel.js"
import { initializeTitleNameRotator } from "./name-rotator.js"
import { initializeViewToggle } from "./view-toggle.js"

async function fetchJson(path) {
    const response = await fetch(path)
    if (!response.ok) {
        throw new Error(`Could not load ${path}: HTTP ${response.status}`)
    }
    return response.json()
}

// Highlight the header link of the section on screen, whether you clicked or scrolled there
function initializeHeader() {
    const links = document.querySelectorAll(".header-items a")

    // The margins shrink the view to a thin band a third from the top: a section "enters" when it
    // crosses that band. `root: document` keeps the margins working inside the 3D site's iframe.
    const observer = new IntersectionObserver((entries) => {
        const current = entries.findLast((entry) => entry.isIntersecting)
        if (!current) {
            return
        }
        links.forEach((link) => {
            link.classList.toggle("selected-header-item", link.hash === `#${current.target.id}`)
        })
    }, { root: document, rootMargin: "-33% 0px -66% 0px" })

    document.querySelectorAll("main > section[id]").forEach((section) => observer.observe(section))
}

function initializePage() {
    initializeHeader()
    initializeTitleNameRotator()

    const contentReady = Promise.allSettled([
        fetchJson("data/experiences.json").then(renderExperiences),
        fetchJson("data/projects.json").then(initializeCarousel),
    ])
    initializeViewToggle(contentReady)
}

initializePage()
