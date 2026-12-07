// Project cards (data/projects.json) and the carousel that moves through them.
// One card is "current" (big). Its neighbours are small, with a divider in between. All others are hidden.
// With 1 or 2 projects there are simply fewer neighbours.

const SLIDE_DISTANCE_PX = 56
const SLIDE_DURATION_MS = 420

export function initializeCarousel(projects) {
    const list = document.querySelector(".projects-container")
    const previousButton = document.querySelector(".carousel-previous")
    const nextButton = document.querySelector(".carousel-next")
    const template = document.querySelector("#project-card-template")
    let currentIndex = 0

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

    // Sets the class (or hidden) of every card, based on its distance from the current one.
    function render() {
        cards.forEach((card, index) => {
            const distance = (index - currentIndex + cards.length) % cards.length
            const isPrevious = distance === cards.length - 1 && cards.length > 2

            card.hidden = !(distance === 0 || distance === 1 || isPrevious)
            card.classList.toggle("project-current", distance === 0)
            card.classList.toggle("project-previous", isPrevious)
            card.classList.toggle("project-next", distance === 1)
        })
    }

    function showProject(step) {
        currentIndex = (currentIndex + step + cards.length) % cards.length
        render()
        list.animate(
            [{ transform: `translateX(${step * SLIDE_DISTANCE_PX}px)`, opacity: 0 }, { transform: "none", opacity: 1 }],
            { duration: SLIDE_DURATION_MS, easing: "ease-out" }
        )
    }

    previousButton.addEventListener("click", () => showProject(-1))
    nextButton.addEventListener("click", () => showProject(1))
    previousButton.disabled = nextButton.disabled = cards.length < 2
    render()
}
