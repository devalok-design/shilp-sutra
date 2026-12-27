---
"@devalok/shilp-sutra": patch
---

**Code blocks and axis titles have the text size they were meant to have.** They asked for a size under a name that does not exist, so the browser used another one. Code blocks in `MarkdownViewer` go from 16px to 12px, the size they already had until the colours of the code were loaded, so a block no longer grows while the page loads. Axis titles of charts go from 10px to 12px. The numbers on the axes had the same fault and stay at 10px. A test now fails on a CSS variable that no stylesheet sets.
