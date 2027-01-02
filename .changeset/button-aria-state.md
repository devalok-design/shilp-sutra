---
"@devalok/shilp-sutra": patch
---

`Button` and `IconButton` keep your own `aria-disabled` and `aria-busy`. They were dropped before, so a button that should stay focusable while it does nothing was not announced as unavailable.
