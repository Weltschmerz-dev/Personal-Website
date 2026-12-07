import { loadHeaderFunctionality, toggleHeaderSelected } from "./header.js"
import { loadProjects, loadCarousel } from "./projects.js"
import { loadExperiences } from "./experience.js"
import { initializeTitleNameRotator } from "./name-rotator.js"

function safeInit(stepName, initFn) {
    try {
        initFn()
    } catch (error) {
        console.error(`Initialization failed: ${stepName}`, error)
    }
}

function initializePage() {
    safeInit("header-selected-state", () => toggleHeaderSelected(window.location.hash))
    safeInit("header-functionality", loadHeaderFunctionality)
    safeInit("data-loading", loadData)
    safeInit("carousel", loadCarousel)
    initializeTitleNameRotator()
}

async function loadData() {
    await Promise.all([loadExperiences(), loadProjects()])
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializePage)
} else {
    initializePage()
}
