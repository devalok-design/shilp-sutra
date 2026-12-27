# BadgeGroup

- Import: @devalok/shilp-sutra/ui (as Badge.Group)
- Server-safe: No
- Category: ui

Lays out a row of badges and folds the ones past the limit into a "+N" badge.

## Props
    max: number — Show at most N badges, rest collapsed into "+N" overflow
    gap: "tight" | "default" | "loose" (default: "default")
    size: BadgeProps["size"] — Size passed to the overflow "+N" badge
    onOverflowClick: () => void — Click handler for the overflow "+N" badge
    className: string
    children: ReactNode (REQUIRED)

## Defaults
    gap="default", max=undefined (show all), size="sm" (overflow badge)

## Example
```jsx
<Badge.Group max={3} size="sm" onOverflowClick={() => setShowAll(true)}>
  <Badge>React</Badge>
  <Badge>TypeScript</Badge>
  <Badge>Tailwind</Badge>
  <Badge>Vite</Badge>
  <Badge>Vitest</Badge>
</Badge.Group>
{/* Renders: React, TypeScript, Tailwind, +2 */}
```

## Accessibility
- The group is a plain `<div>` with no role. Badges past `max` are not in the page at all, so screen readers only get "+2".
- With `onOverflowClick`, the "+2" is a button announced as "Show 2 more".

## Do and don't
- **Do** pass `onOverflowClick` when people need to see the hidden badges.
- **Do** put the most important badges first, since the last ones are hidden.
- **Don't** let `max` hide something people must act on, such as an error. Show it outside the group.
- **Don't** use it for a row of people. Use AvatarGroup.

## Composability
- **Wrapper for Badge children** — doesn't style children, just lays them out and optionally collapses overflow into a "+N" indicator.
- **Client component.** The file has `'use client'`. A Server Component can still render it, but has to import `BadgeGroup` by name. `Badge.Group` can't be read there.
- **Overflow indicator is a Badge** — picks `variant="outline" color="neutral"` and the `size` prop on BadgeGroup. Child badges keep their own variant/color/size.
- **Click-to-reveal pattern:** Pair `onOverflowClick` with a Popover / Sheet / Dialog that shows the full list. Without the handler, the overflow badge is inert (decorative count).
- Doesn't accept arbitrary children — only Badges. Non-Badge children render but may look off (no gap rhythm matching).

## Gotchas
- Overflow badge is always `variant="outline" color="neutral"`
- `size` only applies to the overflow badge — child badges keep their own size
- Gap values: tight=4px, default=6px, loose=8px
- Without `onOverflowClick`, the overflow badge is not interactive

## Changes
### v0.29.0
- **Added** Initial release — badge grouping with overflow collapse and click handler
