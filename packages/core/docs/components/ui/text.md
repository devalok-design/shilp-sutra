# Text

- Import: @devalok/shilp-sutra/ui/text
- Server-safe: Yes
- Category: ui

Headings, body copy, labels and captions from one type scale, each rendered as a fitting HTML element.

## Props
    variant: "heading-2xl" | "heading-xl" | "heading-lg" | "heading-md" | "heading-sm" | "heading-xs" | "body-lg" | "body-md" | "body-sm" | "body-xs" | "label-lg" | "label-md" | "label-sm" | "label-xs" | "label-plain-lg" | "label-plain-md" | "label-plain-sm" | "caption" | "overline" | "code"
    as: ElementType (override the auto-selected HTML element)

## Defaults
    variant: "body-md"

## Default Element Mapping
    heading-2xl -> h1, heading-xl -> h2, heading-lg -> h3, heading-md -> h4, heading-sm -> h5, heading-xs -> h6
    body-* -> p, label-* -> span, caption -> span, overline -> span

## Example
```jsx
<Text variant="heading-2xl">Page Title</Text>
<Text variant="body-sm" as="span">Inline text</Text>
<Text variant="label-sm" className="text-text-secondary">SECTION LABEL</Text>
```

## Accessibility
- The variant picks the element, so `heading-xl` is an `<h2>` wherever it is used. Set `as` to keep heading levels in order: `<Text variant="heading-xl" as="h3">`.
- `label-*` and `caption` render a `<span>`. They don't name a form field.

## Do and don't
- **Do** choose the variant for its size and `as` for its meaning.
- **Do** use one `h1` for the page title.
- **Don't** use a `label-*` variant to label a form field. Use Label.
- **Don't** use a heading variant for text that isn't a heading, unless you set `as="p"`.

## Composability
- **Server-safe** (one of few components in the library that is). Can render in RSC trees without `"use client"`.
- No context consumption, no context cascade — pure typography primitive.
- **Semantic HTML by default:** Each variant maps to a meaningful HTML element (h1 through p, span, code). The `as` prop overrides for visual-only demotion: e.g. `<Text variant="heading-xl" as="div">` renders h2-sized text inside a div, useful when the element already has a heading ancestor but you want the visual weight.
- **Other components don't use it:** CardTitle renders a `<div>`, Alert's title a `<p>`, EmptyState an `<h3>` by default and PageHeader an `<h1>`, each with its own type styles.
- Pairs with Code for inline code spans inside body text: `<Text>Call <Code>onClick</Code> to...</Text>`.

## Gotchas
- `label-lg` to `label-xs` and `overline` are automatically uppercase. `label-plain-*` is not
- Use "as" prop to override the HTML element when needed
- Don't put a Text heading inside something that is already a heading (e.g. PageHeader's title). CardTitle is a `<div>`, so a heading inside it is fine

## Changes
### v0.2.0
- **Fixed** `as` prop widened to accept any `React.ElementType` — `<Text as="h1">` no longer causes TypeScript errors

### v0.1.0
- **Added** Initial release
