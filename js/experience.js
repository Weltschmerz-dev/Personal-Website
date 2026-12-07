// Fills the timeline from data/experiences.json.
// Descriptions use a tiny markdown: **bold**, lines starting with "•", "-" or "*" are bullets,
// a blank line starts a new paragraph.

const BULLET = /^[•*-]\s+(.*)$/

export function renderExperiences(experiences) {
    const template = document.querySelector("#experience-card-template")
    const container = document.querySelector("#experiences-container")

    for (const experience of experiences) {
        const card = template.cloneNode(true)
        card.id = ""
        card.hidden = false
        card.className = "card"

        card.querySelector(".title").textContent = experience.title || ""
        card.querySelector(".date").textContent = experience.date || ""
        renderDescription(card.querySelector(".experience-description"), experience.description || "")

        container.appendChild(card)
    }
}

function renderDescription(container, text) {
    const blocks = text.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean)

    for (const block of blocks) {
        const lines = block.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)

        if (BULLET.test(lines[0])) {
            const list = document.createElement("ul")
            const items = []
            for (const line of lines) {
                const match = line.match(BULLET)
                if (match) {
                    items.push(match[1].trim())
                } else {
                    items[items.length - 1] += ` ${line}` // wrapped line continues the previous bullet
                }
            }
            for (const item of items) {
                const listItem = document.createElement("li")
                appendWithBold(listItem, item)
                list.appendChild(listItem)
            }
            container.appendChild(list)
        } else {
            const paragraph = document.createElement("p")
            appendWithBold(paragraph, lines.join(" "))
            container.appendChild(paragraph)
        }
    }
}

// "a **b** c" -> text "a ", <strong>b</strong>, text " c"
function appendWithBold(element, text) {
    text.split(/\*\*(.+?)\*\*/).forEach((part, index) => {
        if (index % 2 === 1) {
            const strong = document.createElement("strong")
            strong.textContent = part
            element.append(strong)
        } else if (part) {
            element.append(part)
        }
    })
}
