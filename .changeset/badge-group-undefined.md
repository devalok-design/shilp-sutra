---
'@devalok/shilp-sutra': patch
---

`Badge.Group` was undefined at runtime in the built package (0.60.0), so any screen rendering `<Badge.Group>` crashed with React error #130 although types passed. It now renders. Importing `BadgeGroup` from `ui/badge-group` or the root is unchanged.
