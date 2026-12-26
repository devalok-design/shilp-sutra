---
'@devalok/shilp-sutra': patch
---

fix(badge): a Badge with both `onClick` and `onDismiss` is now two sibling buttons, not one button inside another; a selectable Badge says whether it is on or off.

- **Clickable + dismissible:** the outer element used to be a `div role="button"` that contained the remove `<button>`. Screen readers read the whole chip as "Design Remove Design, button", and axe failed it (`nested-interactive`). The outer element is now a plain `<span>` holding a label `<button>` (gets `onClick`) and the remove `<button>` (gets `onDismiss`). Still two Tab stops; Enter/Space on the label fires `onClick`, on the X fires `onDismiss`. If you held a `ref` to this badge and called `.focus()`, or queried `[role="button"]` on its outer element, target the inner label button instead.
- **Selectable:** `selected` together with `onClick` now sets `aria-pressed` (true/false), so it is announced as "Design, toggle button, pressed". Badges without `selected` get no `aria-pressed`.
- No visual change.
