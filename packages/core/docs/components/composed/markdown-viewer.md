# MarkdownViewer

- Import: @devalok/shilp-sutra/composed/markdown-viewer
- Server-safe: No
- Category: composed

Renders Markdown with the design system's typography, including tables, task lists and syntax-highlighted code blocks.

## Props
    content: string (markdown source)
    compact: boolean (tighter spacing for inline use)
    allowHtml: boolean (show raw HTML tags as text instead of removing them)
    linkTarget: string (target attribute for links)

## Defaults
    compact={false}, allowHtml={false}, linkTarget="_blank"

## Example
```jsx
<MarkdownViewer content={message.body} />
<MarkdownViewer content={comment} compact />
```

## Accessibility
- Headings keep the level in the source, so `#` becomes an `h1`. On a page that already has a title, start the Markdown at `##`.
- Heading levels 1 to 3 include a "#" link that shows on hover. It is for the mouse only: Tab skips it, and it is hidden from screen readers.
- Links open a new tab without saying so, and are underlined on hover only. Pass `linkTarget="_self"` for links within your own site.
- The "Copy code" button works with Tab and Enter, but it shows on mouse hover only. It stays invisible on keyboard focus and on touch screens.
- Tables are real tables with header cells. Wide ones scroll sideways.

## Do and don't
- **Do** give every code block a language, such as `ts`. Without one it renders as inline code, with no copy button.
- **Do** write alt text for images: `![Orbit home page](orbit.png)`.
- **Don't** pass HTML. Convert it to Markdown first.
- **Don't** use it for text people can edit. Use RichTextEditor.

## Composability
- **Read-only markdown renderer.** For editing, use RichTextEditor (TipTap-based). MarkdownViewer is strictly for display.
- **Built on react-markdown + remark-gfm** — GFM tables, strikethrough, task lists supported out of the box.
- **Syntax highlighting is lazy:** Code blocks with a language fence (```ts, ```python) lazy-load react-syntax-highlighter. First render shows a plain `<pre>` fallback. Don't pre-import.
- **Security posture:** Raw HTML is stripped by default. `allowHtml={true}` shows the tags as plain text; it does not render them as HTML.
- **Links open external by default** (`target="_blank"` + `rel="noopener noreferrer"`). Override via `linkTarget`.
- **compact mode** for inline use (comments, message bubbles). Default spacing is for article-body content.
- **Pairs with Chat's Message.Body** — render markdown from user messages safely. Always keep `allowHtml={false}` for user-generated content.

## Gotchas
- Code blocks with a language fence are syntax-highlighted via `react-syntax-highlighter` (lazy-loaded) — the first render shows a plain `<pre>` fallback
- GFM (tables, strikethrough, task lists) is supported via `remark-gfm`
- Raw HTML is stripped by default — `allowHtml` shows the tags as text and does not render them
- Links open in a new tab by default (`target="_blank"` with `rel="noopener noreferrer"`)

## Changes
### Unreleased
- **Changed** A quote has a quotation mark and a small indent. The line down its side and the italics are gone.

