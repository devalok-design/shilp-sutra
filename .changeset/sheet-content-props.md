---
'@devalok/shilp-sutra': patch
---

fix(sheet): `SheetContent` now passes `onEscapeKeyDown`, `onPointerDownOutside`, `onInteractOutside`, `onOpenAutoFocus` and `onCloseAutoFocus` to Radix. Before, they were spread onto the inner animated `div` and silently ignored: `onEscapeKeyDown={(e) => e.preventDefault()}` did not stop Escape from closing the sheet, and `onOpenAutoFocus` was never called. A sheet holding unsaved edits can now block closing, and focus can be redirected on open and close, as with `DialogContent`. DOM props (`data-*`, `aria-*`, `id`, `style`) still land on the content element.
