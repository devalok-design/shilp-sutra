---
"@devalok/shilp-sutra": minor
---

A picked or current item is no longer filled with pink, and nothing has a line at its left edge.

- Sidebar, MasterDetail, TreeView, vertical Tabs, Table and DataTable now mark it with heavier words. Pass a filled icon to go with them. The words take no more room than before, so picking a row moves nothing. A second line, a badge or a button in the row keeps its own weight.
- The mark's sizes and colours are tokens: set `--selected-dot-color`, `--selected-block-color` or another `--selected-*` token in your CSS to change them.
- New setting: `selectedMark="icon" | "block" | "dot" | "tick"` on each of these, or `data-selected-mark` on any element, such as `<html>` for a whole app. `block` is a grey block, `dot` a small accent dot at the end, and `tick` a tick at the end. The default is `icon`.
- New: `selectedIcon` on TreeItem and on TreeView's `items`, shown while the row is selected.
- MultiSelectPopover, MemberPicker and Combobox show a tick and heavier text. The row under the pointer or the arrow keys in Combobox and Autocomplete is grey, like in Select.
- BottomNavbar: `indicator` is now `none` by default, so the active item has its filled icon and heavier words. `pill` and `tint` are grey.
- An error toast and a chat SystemMessage with `variant="alert"` have a red outline in place of a red fill. The toast's `showAccent` draws nothing and is deprecated.
- Sidebar items set `aria-current` on the current one.
