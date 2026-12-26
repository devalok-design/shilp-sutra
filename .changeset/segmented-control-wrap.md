---
'@devalok/shilp-sutra': patch
---

fix(segmented-control): segments wrap instead of running past a narrow container

Before: the control was `inline-flex w-fit` with no upper width, so four options in a 296px phone card ran past its right edge, and a surrounding CSS grid grew to match and pushed the page off screen. Seen on the BharatTools print sheet page at 360px wide. Now it is capped at its parent and extra segments move to a second row. Controls that already fit look the same, and `fullWidth` is unchanged.
