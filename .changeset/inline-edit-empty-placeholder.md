---
'@devalok/shilp-sutra': patch
---

fix(inline-edit): an empty, editable `InlineEdit` now shows its placeholder. Before, the text-sync effect wrote `textContent = value` (an empty string) after mount and after every blur, wiping the rendered placeholder, so an empty field was invisible. The placeholder is now painted with CSS from `data-placeholder`, so it is never part of the editable text and cannot be saved as the value. It hides while the field is focused, returns after Escape, an untouched blur or a failed save, and does not show on a `readOnly` field.
