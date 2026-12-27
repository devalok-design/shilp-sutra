---
"@devalok/shilp-sutra": patch
---

**CommandPalette: Enter always runs the result you see highlighted.** Tab used to move focus into the results without moving the highlight, so Enter ran a different result from the focused one. Focus now stays in the search field, and the arrow keys move the highlight. Clicking a result works as before. AppCommandPalette gets the same fix.

A button in a custom `emptyState` now responds to Enter.
