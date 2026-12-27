---
"@devalok/shilp-sutra": patch
---

`StatCard`: a long amount is never cut. In a narrow card the end of the value was clipped with no sign of it, so ₹12,34,56,78,901.50 could read as a smaller amount. It now wraps onto a second line, after a comma. Values that fit look the same.
