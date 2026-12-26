---
"@devalok/shilp-sutra": patch
---

`MultiProgressRing`: screen readers now hear each ring and its value. Before, the SVG was a `group` named "Progress rings" with nothing inside it in the accessibility tree, so a screen reader announced the name and no values. Each ring is now a `progressbar` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and the ring's `label` as its name (an unlabelled ring is called "N% progress", like a single `ProgressRing`). Nothing changes on screen: the story renders pixel-identical.
