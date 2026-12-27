# ConfirmDialog

- Import: @devalok/shilp-sutra/composed/confirm-dialog
- Server-safe: No
- Category: composed

A ready-made "are you sure?" dialog with confirm and cancel buttons, a loading state and an error color for destructive actions.

## Props
    open: boolean (REQUIRED, controlled)
    onOpenChange: (open: boolean) => void (REQUIRED)
    title: string (REQUIRED)
    description: string (REQUIRED)
    confirmText: string (default: "Confirm")
    cancelText: string (default: "Cancel")
    color: "accent" | "error" (controls confirm button color)
    loading: boolean (default: false, disables both buttons and adds a spinner to the confirm button)
    onConfirm: () => void | Promise<void> (REQUIRED)

## Defaults
    confirmText="Confirm", cancelText="Cancel", color="accent", loading=false

## Example
```jsx
const [open, setOpen] = useState(false)
<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  title="Delete project?"
  description="This action cannot be undone."
  color="error"
  confirmText="Delete"
  loading={isDeleting}
  onConfirm={async () => { await deleteProject(); setOpen(false) }}
/>
```

## Accessibility
- Has the `alertdialog` role, named by `title` and described by `description`.
- Opening it moves focus to the cancel button, so pressing Enter by mistake does no harm. Tab stays within the dialog.
- Escape calls `onOpenChange(false)`, the same as Cancel, even while `loading` is true. Ignore that call if the action can't be stopped. A click outside does nothing.
- `loading` disables both buttons, and focus moves to the dialog itself. Tab reaches the buttons again once they work. The confirm button is marked busy and its spinner reads "Loading...".
- When it closes, focus goes back to the control that had it when the dialog opened. If the action removes that control, such as a deleted row, move focus yourself.

## Do and don't
- **Do** name the action on the confirm button: "Delete workspace", not "Yes".
- **Do** say what will be lost in `description`, and set `color="error"` for destructive actions.
- **Don't** use it for a form or extra fields. Use Dialog.
- **Don't** ask for confirmation of something people can undo. Do it, and offer Undo in a toast.

## Composability
- **Built on AlertDialog** — a click outside does not close it, Escape does. Portal-rendered.
- **Controlled-only.** Parent owns `open` + `onOpenChange`.
- **onConfirm can be async.** `loading=true` adds a spinner to the confirm button and disables both buttons. Typical: setLoading(true) → await action() → setLoading(false) + setOpen(false).
- **Stays open after confirm** — close via onOpenChange. Keeps the modal up on errors or for chained confirmations.

## Gotchas
- Dialog stays open after confirm — consumer must close it via `onOpenChange`
- Built on AlertDialog internally
- Fully controlled — `open` and `onOpenChange` are required

## Changes
### v0.18.0
- **Fixed** Converted to `forwardRef` pattern

### v0.1.0
- **Added** Initial release
