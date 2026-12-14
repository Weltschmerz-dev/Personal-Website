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

// Highlight the header link of the current section (Home by default)
function initializeHeader() {
    const links = document.querySelectorAll(".header-items a")
    if (links.length === 0) {
        return
    }
    const current = [...links].find((link) => link.getAttribute("href") === window.location.hash) || links[0]
    current.classList.add("selected-header-item")

    links.forEach((link) => {
        link.addEventListener("click", () => {
            links.forEach((other) => other.classList.remove("selected-header-item"))
            link.classList.add("selected-header-item")
        })
    })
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
