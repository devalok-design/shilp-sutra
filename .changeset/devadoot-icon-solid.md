---
'@devalok/shilp-sutra': patch
---

DevadootIcon no longer fades out. Its three gradient stops had no starting colour, so the animation looped each one between transparent and the brand colour: on the idle icon, stop alpha measured 0.01 to 0.99 and back. Each stop now starts on a colour (alpha stays at 1) and breathes between the two brand colours.
