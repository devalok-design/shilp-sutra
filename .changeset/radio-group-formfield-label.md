---
'@devalok/shilp-sutra': patch
---

A screen reader now announces the question above a set of radio buttons. `RadioGroup` inside a `FormField` had no accessible name; it now takes the field's `<Label>` through `aria-labelledby`. An `aria-label` or `aria-labelledby` you pass still wins. No API change.
