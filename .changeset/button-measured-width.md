---
"@devalok/shilp-sutra": patch
---

**A Button's label no longer loses its end when there is room for it.** The width that Button measures for its width animation was rounded to the nearest pixel, so a label in a `truncate` element could miss part of a pixel and show an ellipsis. It is now rounded up. A button can be up to one pixel wider than before.
