This is a starter post. Posts are plain Markdown files in `content/blog`, rendered in your browser by `js/markdown.js`. There is no build step.

## Adding a post

1. Create `content/blog/<slug>.md` with your text.
2. Add one entry to `data/posts.json`: `slug`, `title`, `date`, `summary`.

The title and date come from `data/posts.json`, so the `.md` file has no front matter and does not repeat the title. Start with the text, use `##` for sections.

## What you can write

- **Bold**, *italic* and `inline code`
- [Links](https://weltschmerz.dev) and images
- Numbered and bulleted lists
- Quotes, rules and code blocks

> Raw HTML is not allowed. It is shown as text.

```python
def quote_total(lines):
    return sum(line.price * line.quantity for line in lines)
```
