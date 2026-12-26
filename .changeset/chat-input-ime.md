---
'@devalok/shilp-sutra': patch
---

fix(chat): typing in Hindi, Japanese or any IME script no longer sends half a word, and the message box shows where the cursor is.

- **IME Enter:** on a keyboard that composes words (Hindi, Marathi, Japanese, Chinese), Enter picks the suggested word. MessageInput treated that Enter as Send, so "नमस्" went out before the word was finished. MessageInput and the `Message.EditableBody` edit box now ignore keys while a composition is active (`isComposing`, or `keyCode 229` on Safari); Escape during composition closes the suggestion list instead of cancelling the edit.
- **Focus:** the textarea strips its outline and the bordered wrapper had no focus style, so a keyboard user could not see the field was focused (measured: outline none, wrapper box-shadow none). The wrapper now shows the house ring (accent-9, 2px, offset 2, as Input) while the textarea has focus; focusing the Send button does not ring the whole box.
