---
'@devalok/shilp-sutra': minor
---

Popover: `responsive={false}` keeps the anchored popover below 768px

`PopoverContent` turns into a bottom sheet titled "Options" on viewports under
768px, and there was no way to stop it. It now takes `responsive`, the same
prop `DialogContent` and `SheetContent` have: leave it out (or pass `true`) for
the current behaviour, pass `false` to render the anchored popover at every
width. `PopoverContentProps` gains the optional prop; nothing else changes.

```tsx
<PopoverContent responsive={false}>…</PopoverContent>
```
