// Project cards (data/projects.json) and the carousel that moves through them.
// One card is "current" (big). Its neighbours are small, with a divider in between. All others are hidden.
// With 1 or 2 projects there are simply fewer neighbours.

const SLIDE_DISTANCE_PX = 40
const SLIDE_DURATION_MS = 280

export function initializeCarousel(projects) {
    const list = document.querySelector(".projects-container")
    const previousButton = document.querySelector(".carousel-previous")
    const nextButton = document.querySelector(".carousel-next")
    const template = document.querySelector("#project-card-template")
    let currentIndex = Math.floor(projects.length / 2) // start in the middle

    const cards = projects.map((project) => {
        const card = template.content.firstElementChild.cloneNode(true)

        card.querySelector(".project-title").textContent = project.title
        card.querySelector(".project-description").textContent = project.description
        card.querySelector(".project-link").href = project.cta_url || "#"
        card.querySelector(".project-link-text").textContent = project.cta_text
        card.querySelector(".project-picture source").srcset = project.thumbnail_avif
        const image = card.querySelector(".project-image")
        image.alt = project.title || ""
        image.src = project.thumbnail_webp

        list.appendChild(card)
        return card
    })

    // Shows the current card and its neighbours (in that visual order, so keyboard order matches), hides the rest.
    function render() {
        if (cards.length === 0) {
            return
        }
        const current = cards[currentIndex]
        const next = cards[(currentIndex + 1) % cards.length]
        const previous = cards[(currentIndex - 1 + cards.length) % cards.length]
        const visible = [current]
        if (cards.length > 1) {
            visible.push(next)
        }
        if (cards.length > 2) {
            visible.unshift(previous)
        }

        for (const card of cards) {
            card.hidden = !visible.includes(card)
            card.classList.toggle("project-current", card === current)
            card.classList.toggle("project-previous", card === previous && cards.length > 2)
            card.classList.toggle("project-next", card === next && cards.length > 1)
        }
        list.append(...visible)
    }

    function showProject(step) {
        currentIndex = (currentIndex + step + cards.length) % cards.length
        render()
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return
        }
        // Only a short slide, no fading: fading through "empty" looks like a flash.
        list.animate(
            [{ transform: `translateX(${step * SLIDE_DISTANCE_PX}px)` }, { transform: "none" }],
            { duration: SLIDE_DURATION_MS, easing: "ease-out" }
        )
    }

    previousButton.addEventListener("click", () => showProject(-1))
    nextButton.addEventListener("click", () => showProject(1))
    previousButton.disabled = nextButton.disabled = cards.length < 2
    render()
}
