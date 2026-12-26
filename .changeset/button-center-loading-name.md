---
'@devalok/shilp-sutra': patch
---

fix(button): a Button with `loading` and `loadingPosition="center"` now keeps its label in the accessible name. Before, the label was hidden with `visibility: hidden`, which also removes it from the accessible name, so screen readers announced only the spinner's "Loading..." and `getByRole('button', { name: /save/i })` found nothing (measured in Chromium). The label is now hidden with `opacity: 0`: same pixels and same layout, and the name is the label plus "Loading...".
