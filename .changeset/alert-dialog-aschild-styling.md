---
'@devalok/shilp-sutra': patch
---

`AlertDialogAction` and `AlertDialogCancel` no longer override a Button wrapped with `asChild`

Both slots applied a full button recipe through `cn()`. With `asChild`, those
classes reached the wrapped `<Button>` as `className` and won the
tailwind-merge, so `<AlertDialogCancel asChild><Button variant="soft" color="neutral">`
rendered as an outline button and `<AlertDialogAction asChild><Button color="error">`
rendered accent blue. The docs recommend exactly that pattern.

With `asChild` the slots now pass on only the `className` you give them, so the
Button's `variant`, `color` and `size` apply as written. Without `asChild`
nothing changes.
