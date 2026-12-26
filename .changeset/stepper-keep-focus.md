---
"@devalok/shilp-sutra": patch
---

`Stepper`: choosing a completed step with the keyboard no longer loses focus. Before, pressing Enter on a completed step made it the current step, its `<button>` was replaced by plain content, and focus fell to `<body>` (measured in the Clickable story: `document.activeElement` was `body` after Enter). Focus now moves to that step's list item, which a screen reader announces as "Step 1: Account, current". The list item gets `tabIndex={-1}` (not in the Tab order) and the same focus ring the step button already had, shown for keyboard focus only. Mouse clicks show no ring, and nothing changes at rest.
