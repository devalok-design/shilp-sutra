# Popover

- Import: @devalok/shilp-sutra/ui/popover
- Server-safe: No
- Category: ui

A floating panel anchored to its trigger, for extra controls or detail that do not need a full dialog.

## Props
### Popover (root)
    open: boolean (controlled)
    defaultOpen: boolean (default: false)
    onOpenChange: (open: boolean) => void
    modal: boolean (default: false)

### PopoverTrigger / PopoverAnchor
    asChild: boolean (default: false)

### PopoverContent
    responsive: boolean (default: true)
    side: "top" | "right" | "bottom" | "left" (default: "bottom")
    align: "start" | "center" | "end" (default: "center")
    sideOffset: number (default: 4)
    alignOffset: number (default: 0)
    collisionPadding: number | { top, right, bottom, left } (default: 0)
    onOpenAutoFocus: (event: Event) => void
    onCloseAutoFocus: (event: Event) => void
    onEscapeKeyDown: (event: KeyboardEvent) => void
    onInteractOutside: (event: Event) => void

Below 768px, with `responsive` on, only `className` and `children` reach the bottom sheet.

## Compound Components
    Popover (root)
      PopoverTrigger
      PopoverContent
      PopoverAnchor (optional anchor point)

## Example
```jsx
<Popover>
  <PopoverTrigger asChild><Button>Open</Button></PopoverTrigger>
  <PopoverContent>Content here</PopoverContent>
</Popover>
```

## Accessibility
- The panel has the `dialog` role but no name. Pass `aria-label` or `aria-labelledby` to `PopoverContent`.
- Opening it moves focus into the panel. Escape closes it and focus goes back to the trigger. On a phone it is a bottom sheet, and focus goes back the same way. `onCloseAutoFocus` does not run there.
- The trigger is announced as expanded or collapsed.
- On phones it opens as a bottom sheet titled "Options". Only a screen reader gets that title.

## Do and don't
- **Do** use it for a small set of controls that belong to the trigger, such as a filter.
- **Do** keep the content short enough to read without scrolling.
- **Don't** use it for a list of actions. Use DropdownMenu, which has the right keys.
- **Don't** use it for a plain text hint. Use Tooltip.

## Composability
- Built on Radix Popover — accepts `open`, `onOpenChange`, `defaultOpen`, `modal`.
- **Trigger:** `<PopoverTrigger asChild>` wraps any focusable element.
- **PopoverAnchor:** Optional — decouples the visual anchor from the interactive trigger. Useful when the trigger is small (e.g. an icon button) but you want the popover to position relative to a larger surrounding element.
- **Positioning:** PopoverContent accepts `side` (top / right / bottom / left), `align` (start / center / end), `sideOffset`, and `collisionPadding` — all forwarded to Floating UI via Radix.
- **Portal rendering:** Content portals to body; z-index is `z-popover` (1400) — above Dialog (`z-dialog`) so nested popovers-in-dialogs work correctly.
- **Below 768px:** PopoverContent renders as a bottom sheet titled "Options" instead of an anchored popover. Pass `responsive={false}` on `PopoverContent` to keep the anchored popover at every width, as `DialogContent` and `SheetContent` already allow.
- **Not for tooltips** — use Tooltip for transient hover-label content; Popover is for interactive content (forms, menus, pickers).

## Gotchas
- Uses Framer Motion for enter/exit animations (v0.18.0)
- If content needs to be modal (backdrop, focus trap), pass `modal={true}` to the root Popover
- On mobile (<768px) the bottom sheet drops positioning props (`side`, `align`, `sideOffset`); set `responsive={false}` if a layout depends on them

## Changes
### Unreleased
- **Fixed** On a phone, content longer than the sheet scrolls with a finger. A swipe down closes the sheet only from the handle at the top.
- **Fixed** On a phone the sheet has a real title, so Radix no longer logs that `DialogContent` needs a `DialogTitle`.

### v0.18.0
- **Changed** Migrated to Framer Motion for enter/exit animations
- **Added** `PopoverContentProps` type export

### v0.1.0
- **Added** Initial release
