# Tooltip

- Import: @devalok/shilp-sutra/ui/tooltip
- Server-safe: No
- Category: ui

A short hint that appears when a control is hovered or focused.

## Props
### Tooltip (root)
    open: boolean (controlled)
    defaultOpen: boolean (default: false)
    onOpenChange: (open: boolean) => void
    delayDuration: number (the provider's value when left out)
    disableHoverableContent: boolean (the provider's value when left out)

### TooltipTrigger
    asChild: boolean (default: false)

### TooltipContent
    side: "top" | "right" | "bottom" | "left" (default: "top")
    align: "start" | "center" | "end" (default: "center")
    sideOffset: number (default: 4)
    alignOffset: number (default: 0)
    collisionPadding: number | { top, right, bottom, left } (default: 0)

### TooltipProvider
    delayDuration: number (default: 700)
    skipDelayDuration: number (default: 300)
    disableHoverableContent: boolean (default: false)

Delays are in milliseconds. A Tooltip with no provider around it adds its own, with a delay of 300.

## Compound Components
    TooltipProvider (optional, sets one delay for every tooltip inside it)
      Tooltip (root)
        TooltipTrigger
        TooltipContent

## Example
```jsx
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger asChild><Button>Hover me</Button></TooltipTrigger>
    <TooltipContent>Tooltip text</TooltipContent>
  </Tooltip>
</TooltipProvider>
```

## Accessibility
- Opens on hover and on keyboard focus. Escape closes it.
- The text is connected with `aria-describedby`, so it is read after the trigger's name. It does not name the trigger, so an icon-only button still needs an `aria-label`.
- The trigger must be able to take focus, or keyboard users never see the tooltip.
- Touch screens have no hover, so many people will not see it.

## Do and don't
- **Do** keep it to a few words that add to the visible label.
- **Do** use it to show a keyboard shortcut or the full text of something cut short.
- **Don't** put anything people need to finish the task in a tooltip. Show it on the page.
- **Don't** put links or buttons inside. Use Popover.

## Composability
- Built on Radix Tooltip — accepts `delayDuration`, `skipDelayDuration` (on TooltipProvider), and `open`/`onOpenChange`/`defaultOpen` (on Tooltip root).
- **Auto-provider (v0.22.0+):** If no ancestor TooltipProvider exists, `<Tooltip>` auto-wraps itself with one. Explicit TooltipProvider is still recommended at layout root for shared `delayDuration` tuning.
- **Trigger:** `<TooltipTrigger asChild>` around the element that should show the tooltip on hover/focus. Icon-only buttons are the canonical use case.
- **Not interactive:** TooltipContent is for non-interactive text labels — don't put buttons/links inside. Use HoverCard or Popover when the popped content needs interaction.
- **Positioning:** TooltipContent accepts `side`, `align` and `sideOffset`. There is no arrow part.
- **Portal rendering:** z-index is `z-tooltip` (highest in the stack — above Popover and Dialog).

## Gotchas
- A Tooltip works without a TooltipProvider, because it adds its own. Put one provider at the layout root so all tooltips share a delay
- Don't use Tooltip for critical information — hover-triggered UI is invisible to touch users. Pair with a visible label or aria-description
- TooltipContent children must be inert — no buttons, no links, no focusable elements

## Changes
### v0.22.0
- **Added** Auto-provider: `<Tooltip>` now auto-wraps with `<TooltipProvider>` when no ancestor provider exists. No more "tooltip doesn't appear" issues.
- **Fixed** Content children not rendering — `motion.div` was self-closing (`/>`), so children were never passed through.
- **Fixed** Text invisible in dark mode — `text-accent-fg` resolves to same value as `bg-surface-fg` in dark mode. Changed to `text-surface-1`.

### v0.18.0
- **Changed** Migrated to Framer Motion for enter/exit animations
- **Added** `TooltipContentProps` type export
- **Fixed** Wrapped Tooltip context provider value in `useMemo` for performance

### v0.1.0
- **Added** Initial release
