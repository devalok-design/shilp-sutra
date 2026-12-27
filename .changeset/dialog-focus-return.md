---
'@devalok/shilp-sutra': patch
---

Dialogs give keyboard focus back when they close, and ConfirmDialog keeps focus inside while open.

- **Dialog, AlertDialog, Sheet** opened without their Trigger (with `open` / `onOpenChange`) now return focus to what had it when they opened. It used to drop to the top of the page. This also fixes ConsentPreferences, CommandPalette, "Add Rule" in NotificationPreferences, and the phone sheet of Popover, SplitButton, ColorInput, EmojiPickerPopover, MultiSelectPopover, MemberPicker and DatePicker.
  - Your own `onCloseAutoFocus` still runs first and can still call `preventDefault()`. Focus that you move from an effect or a timeout while the dialog closes is left alone.
  - Focus still drops to the top of the page when the opener is gone or disabled by then (a menu item, for example), and when focusing a field is what opened the dialog, because going back there would open it again.
  - If the opener has a Tooltip, the tooltip shows when focus returns, as it already does with a Trigger.
- **ConfirmDialog** focuses Cancel when it opens, and Tab stays inside, also while `loading`. Focus used to stay on the page behind.
- **AlertDialog** without an `AlertDialogCancel`, or with a disabled one, focuses the dialog itself instead of nothing. Tab then goes to its first control.
