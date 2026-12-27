---
"@devalok/shilp-sutra": patch
---

**Axis titles of charts have the size they were meant to have.** They asked for a text size under a name that does not exist, so they came out at 10px and are now 12px. The numbers on the axes and the code blocks of `MarkdownViewer` had the same fault, and look the same as before. A test now fails on a CSS variable that no stylesheet sets.
