# AlertDialog

- Import: @devalok/shilp-sutra/ui/alert-dialog
- Server-safe: No
- Category: ui

A modal that asks for a decision and stays open until the person picks an action. Use it before something that cannot be undone.

## Props
    open: boolean (controlled)
    onOpenChange: (open: boolean) => void
    defaultOpen: boolean

### AlertDialogContent
    responsive: boolean (default: true) — below 768px, a panel at the bottom edge as tall as its content. Set false to centre it there too

## Compound Components
    AlertDialog (root)
      AlertDialogTrigger
      AlertDialogContent
        AlertDialogHeader
          AlertDialogTitle
          AlertDialogDescription
        AlertDialogFooter
          AlertDialogCancel
          AlertDialogAction

## Defaults
    none

## Example
```jsx
<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button color="error">Delete</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
      <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction>Delete</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

## Accessibility
- Has the `alertdialog` role. `AlertDialogTitle` gives it its name and `AlertDialogDescription` its description.
- Opening it moves focus to `AlertDialogCancel`, so pressing Enter by mistake does no harm. Without a Cancel, the dialog itself takes focus. Tab stays within the dialog.
- Escape closes it, the same as choosing Cancel, and focus goes back to the `AlertDialogTrigger`. A click outside does nothing.
- Without a trigger, focus goes back to the control that had it when the dialog opened. If that control is gone or disabled by then, focus is lost: move it with `onCloseAutoFocus` on `AlertDialogContent`.
- Always include a title and a description. Screen readers read both when it opens.

## Do and don't
- **Do** use it before something that can't be undone, such as deleting an account.
- **Do** name the action on the button: "Delete account", not "Yes".
- **Do** say what will be lost in the description.
- **Don't** use it for news or for a form. Use Dialog.
- **Don't** ask for confirmation of something people can undo. Do it, and offer Undo in a toast.

## Composability
- Built on Radix AlertDialog. Like Dialog, but a click outside does not close it. Escape does, the same as Cancel.
- Same portal + trigger + asChild pattern as Dialog.
- `AlertDialogAction` and `AlertDialogCancel` are semantically distinct from generic buttons: they auto-close the dialog on click. Use them even if you wrap them around a styled Button via `asChild` so the close behavior stays wired.
- **Focus management:** Initial focus lands on `AlertDialogCancel` (the safe default) — destructive confirmation is always one tab away.
- Use AlertDialog for destructive / irreversible actions; use Dialog for everything else.

## Gotchas
- Below 768 px the dialog is a panel at the bottom. A class of your own that changes its shape there needs the same prefix, such as `max-md:max-h-[50vh]`
- AlertDialogAction does NOT have color="error" styling — add it yourself via className or wrap a Button with `asChild`. With `asChild`, Action and Cancel drop their own button classes, so the wrapped Button's `variant`, `color` and `size` apply as written
- On a phone it stops at 85% of the screen height and scrolls from there. Keep the text short enough that the buttons show without scrolling
- Do NOT add a close-on-outside-click handler. Staying open is the point
- AlertDialogCancel receives initial focus; don't flip the convention

## Changes
### v0.19.1
- **Fixed** AlertDialog not centered after Framer Motion animation completes — same `transform: none` fix as Dialog.

### v0.18.0
- **Changed** Overlay animations migrated to Framer Motion (physics-based springs)
- **Added** `AlertDialogContentProps`, `AlertDialogActionProps`, `AlertDialogCancelProps` type exports
- **Fixed** Context provider value wrapped in `useMemo` for performance

### v0.4.2
- **Fixed** AlertDialogHeader/Footer now wrapped in `React.forwardRef` (matches Dialog/Sheet pattern)

### v0.1.0
- **Added** Initial release
