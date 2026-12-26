---
'@devalok/shilp-sutra': patch
---

fix(file-preview): an image preview no longer eats letters typed into a nearby text field.

ImagePreview listened for `f`, `+`, `-`, `=` and `0` on the whole document whenever the pointer rested over the image, and cancelled them. Typing "fix the font size" into a comment box with the mouse over the preview produced "ix the ont size" and flipped the image in and out of fullscreen. Shortcuts now skip keys typed into an input, textarea, select or editable element, and hover counts only while nothing else on the page has focus. With focus inside the preview (its toolbar), or hovering an idle page, `+ - 0 f` work as before.
