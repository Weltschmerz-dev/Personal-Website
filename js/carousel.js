// Project cards (data/projects.json) and the carousel that moves through them.
// The carousel keeps five visible cards (small, small, big, small, small) with a divider between each.

const CAROUSEL_ANIMATION_DURATION_MS = 420
const CAROUSEL_ANIMATION_EASING = "cubic-bezier(0.22, 0.61, 0.36, 1)"
let isCarouselAnimating = false

export function renderProjects(projects) {
    const template = document.querySelector("#project-card-template")
    const container = document.querySelector(".projects-container")

    for (const project of projects) {
        const card = template.content.firstElementChild.cloneNode(true)

        card.querySelector(".project-title").textContent = project.title
        card.querySelector(".project-description").textContent = project.description
        card.querySelector(".project-link").href = project.cta_url || "#"
        card.querySelector(".project-link-text").textContent = project.cta_text
        card.querySelector(".project-picture source").srcset = project.thumbnail_avif
        const image = card.querySelector(".project-image")
        image.alt = project.title || ""
        image.src = project.thumbnail_webp

        container.appendChild(card)
        const divider = document.createElement("li")
        divider.classList.add("secondary-vertical-linebreak")
        divider.setAttribute("aria-hidden", "true")
        divider.hidden = true
        container.appendChild(divider)
    }

    configureProjectVisibility()
}

function configureProjectVisibility() {
    const items = getCarouselItems()
    const midPoint = getCarouselMidpoint(items)
    items[midPoint].hidden = false
    items[midPoint].classList.add("big-box")
    for (let i = 1; i < 3; i++) {
        items[midPoint + i].hidden = false
        items[midPoint - i].hidden = false
        if (i === 2) {
            items[midPoint - i].classList.add("small-box")
            items[midPoint + i].classList.add("small-box")
        }
    }
}

export function configureCarouselButtons() {
    document.querySelector(".carousel-previous").addEventListener("click", () => requestCarouselShift("previous"))
    document.querySelector(".carousel-next").addEventListener("click", () => requestCarouselShift("next"))
}

function requestCarouselShift(direction) {
    if (!isCarouselAnimating) {
        animateCarouselShift(direction)
    }
}

function animateCarouselShift(direction) {
    const projectContainer = document.querySelector(".projects-container")
    if (!projectContainer) {
        return
    }
    const projectsBox = projectContainer.closest(".my-projects")

    const itemsBeforeUpdate = getCarouselItems()
    if (itemsBeforeUpdate.length < 5) {
        return
    }

    const lockedProjectContainerHeight = Math.ceil(projectContainer.getBoundingClientRect().height)
    projectContainer.style.height = `${lockedProjectContainerHeight}px`
    projectContainer.style.minHeight = `${lockedProjectContainerHeight}px`

    if (projectsBox) {
        const lockedProjectsBoxHeight = Math.ceil(projectsBox.getBoundingClientRect().height)
        projectsBox.style.minHeight = `${lockedProjectsBoxHeight}px`
    }

    const previousVisibleRects = new Map()
    for (const item of itemsBeforeUpdate) {
        if (item.hidden) {
            continue
        }
        previousVisibleRects.set(item, item.getBoundingClientRect())
    }

    isCarouselAnimating = true
    projectContainer.classList.add("carousel-animating")

    if (direction === "next") {
        applyNextProjectState(itemsBeforeUpdate, projectContainer)
    } else {
        applyPreviousProjectState(itemsBeforeUpdate, projectContainer)
    }

    const animations = []
    const entryOffset = direction === "next" ? 56 : -56
    const exitOffset = direction === "next" ? -56 : 56
    const itemsAfterUpdate = getCarouselItems()

    for (const item of itemsAfterUpdate) {
        if (item.hidden) {
            continue
        }

        const isDivider = isCarouselDivider(item)

        const firstRect = previousVisibleRects.get(item)
        const lastRect = item.getBoundingClientRect()

        if (firstRect) {
            const deltaX = firstRect.left - lastRect.left
            const deltaY = firstRect.top - lastRect.top
            const scaleX = isDivider || lastRect.width === 0 ? 1 : firstRect.width / lastRect.width
            const scaleY = isDivider || lastRect.height === 0 ? 1 : firstRect.height / lastRect.height
            const hasMove = Math.abs(deltaX) > 0.5 || Math.abs(deltaY) > 0.5
            const hasScale = Math.abs(scaleX - 1) > 0.01 || Math.abs(scaleY - 1) > 0.01

            if (hasMove || hasScale) {
                const moveKeyframes = isDivider
                    ? [
                        { transform: `translate(${deltaX}px, ${deltaY}px)`, opacity: 1 },
                        { transform: "translate(0, 0)", opacity: 1 }
                    ]
                    : [
                        {
                            transform: `translate(${deltaX}px, ${deltaY}px) scale(${scaleX}, ${scaleY})`,
                            transformOrigin: "center center"
                        },
                        {
                            transform: "translate(0, 0) scale(1, 1)",
                            transformOrigin: "center center"
                        }
                    ]

                const moveAnimation = item.animate(moveKeyframes, {
                    duration: CAROUSEL_ANIMATION_DURATION_MS,
                    easing: CAROUSEL_ANIMATION_EASING,
                    fill: "both"
                })
                animations.push(moveAnimation.finished.catch(() => {}))
            }
        } else {
            const enterKeyframes = isDivider
                ? [
                    { opacity: 0, transform: `translateX(${entryOffset * 0.8}px)` },
                    { opacity: 1, transform: "translateX(0)" }
                ]
                : [
                    { opacity: 0, transform: `translateX(${entryOffset}px) scale(0.92)` },
                    { opacity: 1, transform: "translateX(0) scale(1)" }
                ]
            const enterAnimation = item.animate(enterKeyframes, {
                duration: CAROUSEL_ANIMATION_DURATION_MS,
                easing: CAROUSEL_ANIMATION_EASING,
                fill: "both"
            })
            animations.push(enterAnimation.finished.catch(() => {}))
        }
    }

    for (const [item, rect] of previousVisibleRects.entries()) {
        if (item.isConnected && !item.hidden) {
            continue
        }

        const isDivider = isCarouselDivider(item)

        // A <div> copy, because a loose <li> outside a list would be invalid
        const ghost = document.createElement("div")
        ghost.className = item.className
        ghost.append(...Array.from(item.childNodes, (node) => node.cloneNode(true)))
        ghost.classList.add("carousel-ghost")
        ghost.classList.add(isDivider ? "carousel-ghost-divider" : "carousel-ghost-card")
        ghost.hidden = false
        ghost.inert = true
        ghost.style.left = `${rect.left}px`
        ghost.style.top = `${rect.top}px`
        ghost.style.width = `${rect.width}px`
        ghost.style.height = `${rect.height}px`
        document.body.appendChild(ghost)

        const ghostKeyframes = isDivider
            ? [
                { opacity: 1, transform: "translateX(0)" },
                { opacity: 0, transform: `translateX(${exitOffset * 0.8}px)` }
            ]
            : [
                { opacity: 1, transform: "translateX(0) scale(1)" },
                { opacity: 0, transform: `translateX(${exitOffset}px) scale(0.92)` }
            ]
        const ghostAnimation = ghost.animate(ghostKeyframes, {
            duration: CAROUSEL_ANIMATION_DURATION_MS,
            easing: CAROUSEL_ANIMATION_EASING,
            fill: "both"
        })

        const ghostAnimationPromise = ghostAnimation.finished
            .catch(() => {})
            .finally(() => ghost.remove())
        animations.push(ghostAnimationPromise)
    }

    const finishAnimation = () => {
        isCarouselAnimating = false
        projectContainer.classList.remove("carousel-animating")
        projectContainer.style.height = ""
        projectContainer.style.minHeight = ""
        if (projectsBox) {
            projectsBox.style.minHeight = ""
        }
    }

    if (animations.length === 0) {
        finishAnimation()
        return
    }

    Promise.allSettled(animations).finally(finishAnimation)
}

function getCarouselItems() {
    return Array.from(document.querySelectorAll(".projects-container > li"))
}

function isCarouselDivider(item) {
    return item.classList.contains("secondary-vertical-linebreak")
}

function getCarouselMidpoint(items) {
    let midpoint = Math.floor(items.length / 2)
    if (items.length % 2 === 0) {
        midpoint -= 1
    }
    return midpoint
}

function applyNextProjectState(projectsAndLinebreaks, projectContainer) {
    const midPoint = getCarouselMidpoint(projectsAndLinebreaks)

    projectsAndLinebreaks[midPoint].classList.remove("big-box")
    projectsAndLinebreaks[midPoint].classList.add("small-box")
    projectsAndLinebreaks[midPoint - 2].hidden = true
    projectsAndLinebreaks[midPoint - 1].hidden = true
    projectsAndLinebreaks[midPoint + 2].classList.add("big-box")
    projectsAndLinebreaks[midPoint + 2].classList.remove("small-box")
    projectsAndLinebreaks[midPoint + 3].hidden = false
    projectsAndLinebreaks[midPoint + 4].hidden = false
    projectsAndLinebreaks[midPoint + 4].classList.add("small-box")
    projectsAndLinebreaks[midPoint - 4].remove()
    projectsAndLinebreaks[midPoint - 3].remove()
    projectContainer.appendChild(projectsAndLinebreaks[midPoint - 4])
    projectContainer.appendChild(projectsAndLinebreaks[midPoint - 3])
}

function applyPreviousProjectState(projectsAndLinebreaks, projectContainer) {
    const midPoint = getCarouselMidpoint(projectsAndLinebreaks)

    projectsAndLinebreaks[midPoint].classList.remove("big-box")
    projectsAndLinebreaks[midPoint].classList.add("small-box")
    projectsAndLinebreaks[midPoint + 2].hidden = true
    projectsAndLinebreaks[midPoint + 1].hidden = true
    projectsAndLinebreaks[midPoint - 2].classList.add("big-box")
    projectsAndLinebreaks[midPoint - 2].classList.remove("small-box")
    projectsAndLinebreaks[midPoint - 4].classList.add("small-box")
    projectsAndLinebreaks[midPoint + 4].remove()
    projectsAndLinebreaks[midPoint + 3].remove()
    projectContainer.insertBefore(projectsAndLinebreaks[midPoint + 3], projectContainer.childNodes[0])
    projectContainer.insertBefore(projectsAndLinebreaks[midPoint + 4], projectContainer.childNodes[0])
    projectsAndLinebreaks[midPoint - 3].hidden = false
    projectsAndLinebreaks[midPoint - 4].hidden = false
}
