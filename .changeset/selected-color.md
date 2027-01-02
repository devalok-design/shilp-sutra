---
"@devalok/shilp-sutra": minor
---

New setting: the current or picked item can have its words and icon in the accent colour of the theme.

- Set `data-selected-color="accent"` on any element, such as `<html>` for a whole app, or `selectedColor="accent"` on Sidebar, MasterDetail, TreeView, TabsList, Table or DataTable. BottomNavbar, Combobox, MultiSelectPopover and MemberPicker follow the attribute; the lists of the last three only when it is on `<html>` or `<body>`.
- It works with each `selectedMark`. The default is `neutral`, which looks as before.
- The colour is `--color-accent-11`. Set `--selected-text-color` to use another one.
