---
"@devalok/shilp-sutra": patch
---

**A Button's label no longer loses its end when there is room for it.** The width that Button measures for its width animation is now rounded up, and it is measured again when the web font has arrived. Before, a label in a `truncate` element could miss part of a pixel and show an ellipsis. A button can be up to one pixel wider than before.
