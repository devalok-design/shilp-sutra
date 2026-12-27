# VisuallyHidden

- Import: @devalok/shilp-sutra/ui/visually-hidden
- Server-safe: Yes
- Category: ui

Hides text from the screen while keeping it available to screen readers.

## Props
    standard span attributes

## Example
```jsx
<VisuallyHidden>Screen reader only text</VisuallyHidden>
```

## Accessibility
- The text is read where it sits in the page, and is not shown on screen.
- Text inside a control that has an `aria-label` is not read, because the label replaces it.

## Do and don't
- **Do** use it to say in words what is only shown visually, such as "Rated 4 out of 5" for a row of stars.
- **Do** use it for a Dialog title the design leaves out.
- **Don't** put a button or link inside it. Focus would land on something that isn't visible.
- **Don't** hide instructions that sighted people need too. Show them with Text.

## Composability
- Server-safe. Works anywhere — no context, no cascade.
- Canonical use: wrap a DialogTitle / SheetTitle that must exist for a11y but shouldn't show visually (`<DialogTitle asChild><VisuallyHidden>...</VisuallyHidden></DialogTitle>`).
- Not needed inside IconButton. Its `aria-label` is the name, and text inside the button is not read.
- Uses the `sr-only` CSS pattern under the hood — content is in the DOM, clipped to a 1px box.

## Gotchas
- Content is visually hidden but accessible to screen readers
- Useful for providing accessible labels without visual UI
- Don't use for content you want hidden entirely — that's `hidden` or conditional rendering

## Changes
### v0.1.0
- **Added** Initial release
