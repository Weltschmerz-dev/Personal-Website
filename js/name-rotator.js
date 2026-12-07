// Typewriter effect on .title-name. The names come from data-title-names="A|B|C".

const HOLD_MS = 5000
const TYPING_MS = 75
const DELETING_MS = 45
const SWITCH_MS = 180

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function initializeTitleNameRotator() {
    const title = document.querySelector(".title-name")
    if (!title) {
        return
    }
    const names = (title.dataset.titleNames || "").split("|").map((name) => name.trim()).filter(Boolean)
    if (names.length < 2) {
        return
    }

    const text = document.createElement("span")
    text.className = "title-name-text"
    text.setAttribute("aria-hidden", "true") // the heading keeps its aria-label
    const caret = document.createElement("span")
    caret.className = "title-name-caret"
    caret.textContent = "|"
    caret.setAttribute("aria-hidden", "true")
    title.replaceChildren(text, caret)

    // Keep the box as wide as the longest name, so the layout does not jump while typing
    function lockSize() {
        const current = text.textContent
        let widest = 0
        for (const name of names) {
            text.textContent = name
            widest = Math.max(widest, text.getBoundingClientRect().width)
        }
        text.textContent = current
        const caretWidth = Math.ceil(caret.getBoundingClientRect().width)
        title.style.width = `${Math.ceil(widest + caretWidth * 2 + 16)}px`
        title.style.height = `${Math.ceil(parseFloat(getComputedStyle(title).lineHeight))}px`
    }

    // An empty string collapses the line, so show a non-breaking space instead
    const show = (value) => {
        text.textContent = value || " "
    }

    async function rotate() {
        for (let i = 0; ; i = (i + 1) % names.length) {
            const name = names[i]
            show(name)
            await sleep(HOLD_MS)
            for (let length = name.length - 1; length >= 0; length--) {
                show(name.slice(0, length))
                await sleep(length > 0 ? DELETING_MS : SWITCH_MS)
            }
            const next = names[(i + 1) % names.length]
            for (let length = 1; length < next.length; length++) {
                show(next.slice(0, length))
                await sleep(TYPING_MS)
            }
        }
    }

    lockSize()
    document.fonts.ready.then(lockSize)
    window.addEventListener("resize", lockSize)
    rotate()
}
