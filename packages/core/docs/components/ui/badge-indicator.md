# BadgeIndicator

- Import: @devalok/shilp-sutra/ui (as Badge.Indicator)
- Server-safe: No
- Category: ui

A count or dot pinned to the corner of an icon, avatar or button to show that something is new.

## Props
    count: number — Numeric value to display
    max: number (default: 99) — Cap display at this value, shows "99+" when exceeded
    dot: boolean (default: false) — Show a small dot instead of count
    color: "error" | "success" | "warning" | "accent" | "info" (default: "error")
    invisible: boolean (default: false) — Hide the indicator while keeping layout
    showZero: boolean (default: false) — Show indicator when count is 0
    placement: "top-right" | "top-left" | "bottom-right" | "bottom-left" (default: "top-right")
    className: string
    children: ReactNode (REQUIRED) — The element to attach the indicator to

## Defaults
    max=99, dot=false, color="error", invisible=false, showZero=false, placement="top-right"

## Example
```jsx
<Badge.Indicator count={5}>
  <IconButton icon={IconBell} variant="ghost" aria-label="Notifications, 5 unread" />
</Badge.Indicator>

<Badge.Indicator dot color="success">
  <IconButton icon={IconInbox} variant="ghost" aria-label="Inbox, new messages" />
</Badge.Indicator>
```

## Accessibility
- The count is read as a bare number after the control, and the dot is not read at all. Put the meaning in the control's label: `aria-label="Notifications, 5 unread"`.
- A change in the count is not announced.
- With reduced motion the indicator fades in instead of growing.

## Do and don't
- **Do** update the `aria-label` whenever the count changes.
- **Do** use `dot` when the exact number doesn't matter.
- **Don't** use it for words such as "New". Use Badge.
- **Don't** use the dot for a person's presence. Use the `status` prop on Avatar, which is announced.

## Composability
- **Overlay wrapper** — takes any child and overlays a positioned count/dot at the specified corner. The child must be inline-friendly (anything that renders in a span-wrapped position: relative context).
- **Common pairings:** IconButton (notification bell with count), Button (cart with item count), tabs (unread indicator).
- **Invisible for layout stability:** Use `invisible={true}` to keep the child's position consistent when the badge should disappear — avoids layout shift as counts appear/disappear.
- **showZero vs hide-on-zero:** By default `count={0}` hides the indicator. Set `showZero={true}` for use cases where "zero" is meaningful (scores, pending items that should display 0 explicitly).
- **Dot vs count:** `dot={true}` is a static dot that shows presence only (new activity); count is a numeric badge. They're mutually exclusive — setting both uses dot.

## Gotchas
- Wraps children in `position: relative` span — the indicator is absolutely positioned
- Animation uses spring physics, respects `prefers-reduced-motion`
- When `count > max`, displays `${max}+` (e.g., "99+")
- `invisible` keeps the layout but hides the dot/count (useful for transitions)

## Changes
### v0.29.0
- **Added** Initial release — animated notification indicator with count, dot, placement, and color
