---
'@devalok/shilp-sutra': patch
---

fix(inline-edit): an empty `InlineEdit` now shows its placeholder. Before, the text-sync effect wrote `textContent = value` (an empty string) after mount and after every blur, wiping the rendered placeholder, so an empty field was invisible: measured in Storybook `WithPlaceholder`, the textbox's text was `""`; it is now `"Add a title..."`. Focusing still clears the hint, typing saves only the typed text, Escape and an untouched blur bring the hint back.
