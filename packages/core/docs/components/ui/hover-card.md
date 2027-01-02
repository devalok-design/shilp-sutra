# HoverCard

- Import: @devalok/shilp-sutra/ui/hover-card
- Server-safe: No
- Category: ui

A card of extra detail that appears when the pointer rests on a trigger. Keyboard users cannot open it, so keep essentials elsewhere.

## Props
### HoverCard (root)
    open: boolean (controlled)
    defaultOpen: boolean (default: false)
    onOpenChange: (open: boolean) => void
    openDelay: number (default: 700)
    closeDelay: number (default: 300)

### HoverCardTrigger
    asChild: boolean (default: false)

### HoverCardContent
    side: "top" | "right" | "bottom" | "left" (default: "bottom")
    align: "start" | "center" | "end" (default: "center")
    sideOffset: number (default: 4)
    alignOffset: number (default: 0)
    collisionPadding: number | { top, right, bottom, left } (default: 0)

Delays are in milliseconds.

## Compound Components
    HoverCard (root)
      HoverCardTrigger
      HoverCardContent

## Example
```jsx
<HoverCard>
  <HoverCardTrigger asChild><span>Hover me</span></HoverCardTrigger>
  <HoverCardContent>Preview content</HoverCardContent>
</HoverCard>
```

## Accessibility
- Opens on hover, and when the trigger gets keyboard focus. Escape closes it.
- The trigger has to be focusable, so use a link or a button. A plain `<span>` works only with a mouse.
- Links and buttons inside the card can't be reached with Tab.
- Screen readers are not told that the card has opened, and it does not open on touch. Everything in it must also be available on the page the trigger leads to.

## Do and don't
- **Do** use it for a preview of what a link leads to, such as a person's profile.
- **Do** keep it to a few lines.
- **Don't** put anything in it that people need to finish a task. Use Popover.
- **Don't** use it to explain an icon. Use Tooltip.

## Composability
- Radix HoverCard — accepts `open`, `onOpenChange`, `defaultOpen`, `openDelay` (ms before show), `closeDelay` (ms before hide).
- **Distinction from Tooltip:** HoverCard is for a richer preview, such as a user card or a link preview. Tooltip is for a short text label. Avoid links, buttons and fields in the card, since Tab can't reach them.
- **Distinction from Popover:** Popover opens on click/focus; HoverCard opens on hover/focus. Use HoverCard when the intent is a passive preview, Popover when the user must explicitly invoke the panel.
- **Trigger:** `<HoverCardTrigger asChild>` wraps any element. Use a link or a button, so the card opens on keyboard focus too.
- **Touch:** it does not open on touch. Use Popover for anything people need.
- **Portal + z-index:** z-popover (1400), same as DropdownMenu/Popover.

## Gotchas
- Overlay component — uses Framer Motion for enter/exit animations (v0.18.0)
- Don't nest another HoverCard inside one — both open on the same hover and conflict

## Changes
### v0.18.0
- **Changed** Migrated to Framer Motion for enter/exit animations
- **Added** `HoverCardContentProps` type export

### v0.14.0
- **Changed** z-index promoted from `z-dropdown` (1000) to `z-popover` (1400) — fixes content rendering behind Sheet/Dialog overlays

### v0.1.0
- **Added** Initial release
