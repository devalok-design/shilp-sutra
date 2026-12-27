# SimpleTooltip

- Import: @devalok/shilp-sutra/composed/simple-tooltip
- Server-safe: No
- Category: composed

A tooltip in one component: wrap the trigger, pass the content, and skip the provider setup.

## Props
    content: ReactNode (REQUIRED — tooltip content)
    side: "top" | "right" | "bottom" | "left" (default: "top")
    align: "start" | "center" | "end" (default: "center")
    delayDuration: number (ms, default: 300)
    children: ReactNode (trigger element)

## Defaults
    side="top", align="center", delayDuration=300

## Example
```jsx
<SimpleTooltip content="Edit this item">
  <IconButton icon={<IconEdit />} aria-label="Edit" />
</SimpleTooltip>
```

## Accessibility
- Opens on hover after `delayDuration`, and straight away on keyboard focus. Escape closes it and focus stays on the trigger.
- The text is connected with `aria-describedby`, so it adds to the trigger's name. An icon-only button still needs its own `aria-label`.
- The trigger must be able to take focus, or keyboard users can't open the tooltip.
- Touch screens have no hover, so many people will not see it.

## Do and don't
- **Do** keep it to a few words that add to the visible label.
- **Do** wrap a Button, IconButton or link, which can take focus.
- **Don't** put anything people need to finish the task in it. Show that on the page.
- **Don't** put links or buttons inside. Use Popover.

## Composability
- **One-liner Tooltip** — wraps TooltipProvider + Tooltip + TooltipTrigger + TooltipContent so consumers don't have to manually compose them for a simple label.
- **When to use:** 90% of tooltip use cases (icon-only button labels, abbreviated text expansions, secondary info). Use the ui/Tooltip compound for advanced cases (controlled open, nested triggers, custom animations).
- **Always mounts its own TooltipProvider** — safe to drop anywhere. Note it does NOT inherit an ancestor `TooltipProvider`'s `delayDuration`; its own `delayDuration` prop (default 300ms) always wins. Set it per-tooltip via the prop.
- **Content must be inert** — same rule as ui/Tooltip. For interactive popped content, use Popover or HoverCard.
- **Pairs with IconButton** — the canonical pattern for labeled icon buttons.

## Gotchas
- Wraps the full Tooltip compound (Provider + Tooltip + Trigger + Content) into one component — no need for TooltipProvider
- Unlike the low-level Tooltip, SimpleTooltip does not require wrapping in a TooltipProvider

## Changes
### v0.18.0
- **Fixed** Type definition corrected

### v0.1.0
- **Added** Initial release
