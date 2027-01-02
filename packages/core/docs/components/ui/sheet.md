# Sheet

- Import: @devalok/shilp-sutra/ui/sheet
- Server-safe: No
- Category: ui

A panel that slides in from an edge of the screen for a side task. On mobile it comes up from the bottom.

## Props
### SheetContent
    side: "top" | "bottom" | "left" | "right"

## Compound Components
    Sheet (root)
      SheetTrigger
      SheetContent (side prop)
        SheetHeader
          SheetTitle
          SheetDescription
        [body content]
        SheetFooter
      SheetClose

## Example
```jsx
<Sheet>
  <SheetTrigger asChild><Button>Open</Button></SheetTrigger>
  <SheetContent side="right">
    <SheetHeader>
      <SheetTitle>Settings</SheetTitle>
    </SheetHeader>
    <div>Content</div>
  </SheetContent>
</Sheet>
```

## Defaults
    side="right"

## Accessibility
- Has the `dialog` role. `SheetTitle` gives it its name and `SheetDescription` its description.
- Opening it moves focus to the first control inside. Tab stays within the sheet.
- Escape closes it, and focus goes back to the trigger. Without one, it goes back to the control that had focus when the sheet opened. If that control is gone or disabled by then, focus is lost: move it with `onCloseAutoFocus` on `SheetContent`.
- The close button in the corner is announced as "Close".
- When someone has asked for reduced motion, the sheet appears in place without sliding.

## Do and don't
- **Do** use it for details or settings that people check against the page behind it.
- **Do** keep the main action visible at the end of the sheet.
- **Don't** use it for a short yes or no question. Use AlertDialog.
- **Don't** put a long form with many steps in a sheet. Give it a page.

## Composability
- Same primitives as Dialog — open/onOpenChange/defaultOpen, trigger asChild, portal rendering, focus trap.
- `side` controls both the enter-from edge and the layout: top/bottom sides full-width, left/right sides ~75% of viewport (capped at sm breakpoint).
- Use Sheet for side-anchored drawers (settings panels, mobile navigation); use Dialog for centered modals.
- On mobile (`isMobile` from use-mobile), consider Sheet as the mobile-friendly equivalent of a Dialog/Popover — more thumb-reachable on tall screens.

## Gotchas
- Uses Framer Motion for slide enter/exit animations (v0.18.0)
- SheetTitle is required for accessibility (same rule as Dialog)

## Changes
### v0.18.0
- **Changed** Migrated to Framer Motion for enter/exit animations
- **Added** `SheetContentProps` type export

### v0.3.0
- **Fixed** SheetHeader/Footer now support ref forwarding

### v0.1.0
- **Added** Initial release
