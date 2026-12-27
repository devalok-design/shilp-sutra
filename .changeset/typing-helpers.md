---
"@devalok/shilp-sutra": patch
---

**Hindi, Japanese and other typing helpers (IME) no longer trigger fields halfway through a word.** The Enter that accepts a suggested word also saved InlineEdit and DataTable cells, picked an option in Combobox, Autocomplete and MultiSelectPopover, ran a command in CommandPalette, picked an emoji in EmojiPicker, and sent CommandBar. The Escape that drops the word also closed the dialog, popover, menu or emoji panel around the field, and the link field in RichTextEditor. These keys now stay with the typing helper. Chat inputs already worked this way.
