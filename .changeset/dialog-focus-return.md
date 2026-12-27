---
'@devalok/shilp-sutra': patch
---

Dialogs give keyboard focus back when they close, and ConfirmDialog keeps focus inside while open.

- **Dialog, AlertDialog, Sheet** opened without their Trigger (with `open` / `onOpenChange`) now return focus to what opened them. It used to drop to the top of the page. This also fixes ConsentPreferences, CommandPalette, "Add Rule" in NotificationPreferences, and the phone sheet of Popover, SplitButton, ColorInput, EmojiPickerPopover, MultiSelectPopover, MemberPicker and DatePicker. Your own `onCloseAutoFocus` still runs first and can still call `preventDefault()`, and focus you move yourself while the dialog closes is left alone.
- **ConfirmDialog** focuses Cancel when it opens, and Tab stays inside. Focus used to stay on the page behind.
- **AlertDialog** without an `AlertDialogCancel`, or with a disabled one, focuses its first control instead of nothing.
