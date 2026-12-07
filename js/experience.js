import { fetchJsonFromFile } from "./data.js"

export async function loadExperiences() {
    const experiencesObject = await fetchJsonFromFile("./data/experiences.json")
    const experienceTemplate = document.querySelector("#experience-card-template")
    const experienceContainer = document.querySelector("#experiences-container")

    for (let experience of experiencesObject) {
        const newExperienceElement = experienceTemplate.cloneNode(true)
        newExperienceElement.id = ""
        newExperienceElement.hidden = false
        newExperienceElement.className = "card"

        const titleElement = newExperienceElement.querySelector(".title")
        const dateElement = newExperienceElement.querySelector(".date")
        const descriptionElement = newExperienceElement.querySelector(".experience-description")

        titleElement.textContent = experience["title"] || ""
        dateElement.textContent = experience["date"] || ""
        renderExperienceDescription(descriptionElement, experience["description"] || "")

        experienceContainer.appendChild(newExperienceElement)
    }
}

function renderExperienceDescription(containerElement, descriptionText) {
    containerElement.replaceChildren()

    const blocks = String(descriptionText)
        .split(/\n\s*\n/g)
        .map((block) => block.trim())
        .filter((block) => block.length > 0)

    for (const block of blocks) {
        const lines = block
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter((line) => line.length > 0)

        if (lines.length === 0) {
            continue
        }

        const bulletItems = []
        let currentBulletItem = null
        let canBeBulletBlock = true

        for (const line of lines) {
            const bulletMatch = line.match(/^(?:[•*-]\s+)(.*)$/)
            if (bulletMatch) {
                if (currentBulletItem !== null) {
                    bulletItems.push(currentBulletItem)
                }
                currentBulletItem = bulletMatch[1].trim()
            } else if (currentBulletItem !== null) {
                // Treat wrapped lines as continuation of the current bullet item.
                currentBulletItem = `${currentBulletItem} ${line}`
            } else {
                canBeBulletBlock = false
                break
            }
        }

        if (canBeBulletBlock && currentBulletItem !== null) {
            bulletItems.push(currentBulletItem)
            const listElement = document.createElement("ul")
            for (const bulletItem of bulletItems) {
                const listItemElement = document.createElement("li")
                appendInlineExperienceFormatting(listItemElement, bulletItem)
                listElement.appendChild(listItemElement)
            }
            containerElement.appendChild(listElement)
            continue
        }

        const paragraphElement = document.createElement("p")
        appendInlineExperienceFormatting(paragraphElement, lines.join(" "))
        containerElement.appendChild(paragraphElement)
    }
}

function appendInlineExperienceFormatting(targetElement, rawText) {
    const text = String(rawText)
    const boldPattern = /\*\*(.+?)\*\*/g
    let match = null
    let cursor = 0

    while ((match = boldPattern.exec(text)) !== null) {
        if (match.index > cursor) {
            targetElement.append(document.createTextNode(text.slice(cursor, match.index)))
        }

        const strongElement = document.createElement("strong")
        strongElement.textContent = match[1]
        targetElement.append(strongElement)
        cursor = boldPattern.lastIndex
    }

    if (cursor < text.length) {
        targetElement.append(document.createTextNode(text.slice(cursor)))
    }
}
