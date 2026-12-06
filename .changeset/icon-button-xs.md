---
'@devalok/shilp-sutra': minor
---

IconButton: add `size="xs"`

`IconButton` stopped at `sm`, though `Button` has had `size="icon-xs"` (28px)
all along, and the `Table` JSDoc already showed `<IconButton size="xs">` for row
actions, which did not type-check. `size="xs"` now maps to `icon-xs` and, like
`sm` and `md`, keeps the 44px touch target through an invisible `::before`.
