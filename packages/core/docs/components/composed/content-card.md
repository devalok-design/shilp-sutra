# ContentCard

A card with ready-made header, body and footer props. Deprecated: compose the parts of Card instead.

> **DEPRECATED (v0.44.0)** — will be removed in the next major. Compose `Card` + `CardHeader`/`CardTitle`/`CardAction`/`CardContent`/`CardFooter` instead (they cover every ContentCard feature on the gap model). Migration: `headerTitle` → `<CardTitle>`, `headerActions` → `<CardAction>`, `padding` → Card `size`, `footer` → `<CardFooter>`. See MIGRATION.md → v0.44.0.

- Import: @devalok/shilp-sutra/composed/content-card
- Server-safe: Yes
- Category: composed

## Props
    variant: "default" | "outline" | "ghost"
    padding: "default" | "compact" | "spacious" | "none"
    header: ReactNode (custom header content)
    headerTitle: string (simple text header)
    headerActions: ReactNode (actions in header area)
    footer: ReactNode
    children: ReactNode (body)

## Defaults
    variant="default", padding="default"

## Example
```jsx
<ContentCard headerTitle="Team Members" headerActions={<Button size="sm">Add</Button>}>
  <p>Member list here</p>
</ContentCard>
```

## Accessibility
- Renders a plain `<div>` with no role. It takes no focus.
- `headerTitle` is an `<h3>`. `CardTitle` is a `<div>`, so put a heading inside it when you move to Card.
- The background or border changes on hover even though the card can't be clicked.

## Do and don't
- **Do** use Card and its parts for anything new.
- **Do** use `header` with your own heading when an `<h3>` is the wrong level for the page.
- **Don't** put `onClick` on the card. Put a Link or Button inside it.
- **Don't** pass `headerTitle` or `headerActions` along with `header`. Only `header` is shown, so put everything in it.

## Composability
- **Server-safe higher-level Card** — a standalone card (it does not render ui/Card) with conventional header/title/actions/footer slots.
- **When to use:** List rows, dashboard tiles, any "card with title + optional actions + body + optional footer" pattern. Use raw ui/Card for custom layouts or when you need accent bars.
- **Slot precedence:** `header` beats `headerTitle`. Use `headerTitle` for simple strings, `header` for rich content.
- **padding variants** (default/compact/spacious/none) set once on ContentCard; it applies to the header, body and footer. With a header or footer, `none` falls back to the default padding.

## Gotchas
- Server-safe: can be imported directly in Next.js Server Components
- Use `headerTitle` for simple text headers; use `header` for custom header content
- `header` takes precedence over `headerTitle` if both are provided

## Changes
### v0.2.0
- **Added** Identified as server-safe component

### v0.1.0
- **Added** Initial release
