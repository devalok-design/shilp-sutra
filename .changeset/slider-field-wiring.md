---
'@devalok/shilp-sutra': patch
---

fix(slider): a disabled Slider now looks disabled, and inside a FormField the error, description and required state are announced on the thumb a screen reader focuses.

- **Disabled:** the `disabled:` variants targeted spans that never match, so a disabled Slider rendered at full strength (measured root opacity 1, thumb `pointer-events: auto`). The Root now dims with `data-[disabled]:opacity-action-disabled` (measured 0.45) and the thumb drops pointer events, so it no longer shows the hover lift.
- **FormField wiring:** `aria-invalid`, `aria-describedby` and `aria-required` sat on the Radix Root span, which is not focusable. They now go on each `role="slider"` thumb (every thumb of a range), so focusing the thumb reads "invalid, Pick a budget above 60". An explicit `aria-describedby` / `aria-required` / `aria-invalid` passed to Slider moves to the thumbs too.
