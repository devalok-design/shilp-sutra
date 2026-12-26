---
'@devalok/shilp-sutra': patch
---

DataTable keyboard access. Rows with `onRowClick` could only be clicked with a mouse: they were not in the tab order and ignored the keyboard. They are now Tab stops with the same row-level focus ring as `TableRowLink` (2px accent-9 outline inset), and Enter or Space on the focused row calls `onRowClick` once (held-key repeats ignored; keys pressed in an inner checkbox, button, link or input are left to that control). The global search input, in the toolbar and standalone, showed no focus at all (`outline-hidden` with no replacement); it now shows Input's 2px accent-9 `focus-visible` ring with a 2px offset, and looks the same as before at rest.
