# Code

- Import: @devalok/shilp-sutra/ui/code
- Server-safe: Yes
- Category: ui

Shows code in a monospace font, inline within a sentence or as a block. It does not highlight syntax.

## Props
    variant: "inline" | "block"
    children: ReactNode

## Defaults
    variant="inline"

## Example
```jsx
<Code>onClick</Code>
<Code variant="block">{`const x = 1;\nconsole.log(x);`}</Code>
```

## Accessibility
- Renders `<code>`, or `<pre><code>` for a block, so spaces and line breaks are kept in a block.
- A long line in a block scrolls sideways, but the block sets no Tab stop. Add `tabIndex={0}`, `role="region"` and an `aria-label` so it can be scrolled from the keyboard.
- There is no copy button.

## Do and don't
- **Do** use inline code for names people type or look up, such as a prop or a command.
- **Do** break long lines yourself where the language allows it.
- **Don't** use it for text you only want to stand out. Use `<strong>`, or Text with `as="strong"` and `className="font-semibold"`, since Text sets its own weight.
- **Don't** use it where people edit code. Use Textarea, or RichTextEditor for a code block in a document.

## Composability
- **Server-safe.** No context, no cascade.
- Inline variant composes inside Text, paragraphs, list items, table cells — wherever body text goes.
- Block variant is a `<pre><code>` pair with overflow-x scroll; pair with a dark background Card or MarkdownViewer for long snippets.
- Not a syntax-highlighted code viewer — for that, use RichTextEditor's code block or a dedicated library. Code here is typographic emphasis, not lexer-aware rendering.

## Gotchas
- "block" renders as `<pre><code>`, "inline" renders as `<code>`
- Block variant doesn't syntax-highlight — it's a styled pre tag, nothing more

## Changes
### v0.1.1
- **Fixed** `leading-[150%]` replaced with `leading-ds-relaxed` for token compliance

### v0.1.0
- **Added** Initial release
