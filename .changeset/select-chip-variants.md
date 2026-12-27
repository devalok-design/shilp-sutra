---
'@devalok/shilp-sutra': minor
---

feat(select): `SelectTrigger` gets two property-chip looks, `variant="chip"` and `variant="chip-soft"`.

For inline one-of-N task properties (status, priority) that apps hand-build today (Karm has three picker files with three looks each). Both are pill-shaped, size to their value (`w-fit`, also inside a grid or a column), use 8px inline padding, medium weight, an `xs` chevron, and press in to 97% (off under `prefers-reduced-motion`; no movement on hover).

- `chip-soft` (filled): soft fill and text from `data-palette` on the trigger or any ancestor (default accent). Measured text contrast 6.38:1 to 7.4:1 in light, 7.5:1 to 9.0:1 in dark across accent, info, success, warning, error and neutral.
- `chip` (plain): value on no fill (a dot or icon in the option carries the colour), grey fill on hover.

Keyboard and screen readers get the normal Select: opens on the current value, arrows move, typing a letter jumps. New values only; existing variants are unchanged.
