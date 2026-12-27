# Dialog

- Import: @devalok/shilp-sutra/ui/dialog
- Server-safe: No
- Category: ui

A modal window over the page that traps focus and closes on Escape. Use it for a short task or a form.

## Props
### Dialog (root)
    open: boolean (controlled)
    defaultOpen: boolean (default: false)
    onOpenChange: (open: boolean) => void
    modal: boolean (default: true)

### DialogTrigger / DialogClose
    asChild: boolean (default: false)

### DialogContent
    responsive: boolean (default: true)
    onOpenAutoFocus: (event: Event) => void
    onCloseAutoFocus: (event: Event) => void
    onEscapeKeyDown: (event: KeyboardEvent) => void
    onInteractOutside: (event: Event) => void

`responsive` fills the screen below 768px. Call `event.preventDefault()` in any of the `on…` handlers to stop what would happen next, such as closing on a click outside.

## Compound Components
    Dialog (root)
      DialogTrigger
      DialogContent
        DialogHeader
          DialogTitle
          DialogDescription
        [body content]
        DialogFooter
      DialogClose

## Defaults
    modal=true

## Example
```jsx
<Dialog>
  <DialogTrigger asChild><Button>Open</Button></DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit Profile</DialogTitle>
      <DialogDescription>Make changes to your profile.</DialogDescription>
    </DialogHeader>
    <div>Form fields here</div>
    <DialogFooter>
      <Button>Save</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

## Accessibility
- Has the `dialog` role. `DialogTitle` gives it its name and `DialogDescription` its description.
- Opening it moves focus to the first control inside. Tab stays within the dialog.
- Escape closes it, and focus goes back to the `DialogTrigger`. Without one, it goes back to the control that had focus when the dialog opened. If that control is gone or disabled by then, focus is lost: move it with `onCloseAutoFocus` on `DialogContent`.
- The close button in the corner is announced as "Close".
- `DialogTitle` is required. Wrap it in VisuallyHidden if the design has no visible title.

## Do and don't
- **Do** use it for one short task that people finish or leave.
- **Do** name the action on the main button: "Save changes", not "OK".
- **Don't** use it to confirm something destructive. Use AlertDialog, which doesn't close on an outside click.
- **Don't** open a dialog from another dialog. Close the first one, or use a page.

## Composability
- Built on Radix Dialog primitives — every standard Radix prop passes through (`open`, `onOpenChange`, `defaultOpen`, `modal`).
- **Trigger composition:** `<DialogTrigger asChild>` renders the wrapped element as the trigger — typical pattern is `<DialogTrigger asChild><Button>...</Button></DialogTrigger>`. Without `asChild`, a default button is injected.
- **Portal rendering:** DialogContent portals to `document.body`. CSS containers (`overflow: hidden`, `transform`, stacking contexts) on ancestors of the trigger don't clip it. Container-scoped test queries miss portalled content — use `screen` or the portal root.
- **Focus management:** Radix traps focus inside Content while open and restores it to the trigger on close. First focusable element inside receives focus automatically.
- **Imperative close** from deep children: use `<DialogClose asChild>` around your own button, or `useDialogContext` — no prop drilling.
- **z-index:** DialogContent uses `z-dialog` (configured in Tailwind theme). Nested overlays (Popover inside Dialog) stack on top because Popover uses `z-popover` (1400) higher than `z-dialog`.

## Gotchas
- DialogTitle is required for accessibility — screen readers announce it when the dialog opens
- If your layout suppresses the title visually, use `<VisuallyHidden>` around DialogTitle — don't omit it
- If the control that opened the dialog is removed while it is open, focus lands on the page body. Move it yourself with `onCloseAutoFocus`.
- A dialog that opens because a field gained focus does not send focus back to that field, since that would open it again.

## Changes
### v0.19.1
- **Fixed** Dialog not centered after Framer Motion animation completes — `transform: none` inline style overrode Tailwind `translate-x/y` classes. Centering now handled via Framer Motion `x`/`y` properties.

### v0.18.0
- **Changed** Overlay animations migrated to Framer Motion (physics-based springs)
- **Added** `DialogContentProps`, `DialogTitleProps` type exports
- **Fixed** Context provider value wrapped in `useMemo` for performance

### v0.3.0
- **Fixed** DialogHeader/Footer now support ref forwarding

### v0.1.0
- **Added** Initial release
