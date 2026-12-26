---
'@devalok/shilp-sutra': patch
---

ColorInput (inline): the hex label on the swatch is always readable (4.5:1 or better)

The inline swatch picked white or black text with a luminance cut-off of 0.4,
which is far from where black starts to beat white (0.179). Mid-tone colours
got white text: the Amber preset #DF911A read at 2.45:1, Green #308639 at
4.29:1, and Blue #1479B0 at 4.47:1 because the white was also 95% opaque.
The cut-off is now the true crossover and both label colours are opaque, so
the label uses whichever of black or white contrasts more, and no colour falls
below 4.58:1. Measured after: Amber 8.2:1 (black), Green 4.6:1 (black),
Blue 4.78:1 (white). Dark text is now solid black instead of 80% black.
