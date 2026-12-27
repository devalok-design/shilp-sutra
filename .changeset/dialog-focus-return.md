---
'@devalok/shilp-sutra': patch
---

Dialogs give keyboard focus back when they close, and ConfirmDialog keeps focus inside while open.

- **Dialog, AlertDialog, Sheet** opened without their Trigger (with `open` / `onOpenChange`) now return focus to what had it when they opened. It used to drop to the top of the page. This also fixes ConsentPreferences, CommandPalette, "Add Rule" in NotificationPreferences, and the phone sheet of Popover, SplitButton, ColorInput, EmojiPickerPopover, MultiSelectPopover, MemberPicker and DatePicker.
  - On Dialog, AlertDialog and Sheet, your own `onCloseAutoFocus` still runs first and can still call `preventDefault()`. (Popover does not pass it to its phone sheet, as before.) Focus that you move from an effect or a timeout while the dialog closes is left alone.
  - Focus still drops to the top of the page when the opener is gone or disabled by then (a menu item, for example), and when nothing was pressed between the last focus change and the opening. That second case covers a field that opens the dialog by gaining focus, where going back would open it again, and a dialog the app opens by itself right after moving focus.
  - If the opener has a Tooltip, the tooltip shows when focus returns, as it already does with a Trigger.
- **ConfirmDialog** focuses Cancel when it opens, and Tab stays inside, also while `loading`. Focus used to stay on the page behind.
- **AlertDialog** without an `AlertDialogCancel`, or with a disabled one, focuses the dialog itself instead of nothing. Tab then goes to its first control.
