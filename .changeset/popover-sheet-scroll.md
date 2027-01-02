---
"@devalok/shilp-sutra": patch
---

`Popover` on a phone: content longer than the bottom sheet scrolls with a finger. The whole sheet listened for the swipe that closes it, so the content did not move and a swipe down closed the sheet. Now only the handle at the top starts that swipe, and it is a little taller. The sheet also has a real title for a screen reader, so Radix no longer logs a missing `DialogTitle`.
