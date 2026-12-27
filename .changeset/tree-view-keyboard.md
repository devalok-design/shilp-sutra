---
"@devalok/shilp-sutra": patch
---

**TreeView works properly from the keyboard.**

- Enter and Space on a button in a row's `actions` press that button. Before, they selected the row and the button did nothing. Buttons and fields inside a row now keep all their own keys, so a field in a `label` accepts spaces and arrow keys.
- The tree is one Tab stop. Tab lands on the row you used last (at first, the selected row or the first one), arrow keys move between rows, and the next Tab goes to that row's own buttons and then out of the tree. Before, every row was a Tab stop, including rows inside closed branches. Rows in closed branches are now out of reach for the keyboard and for screen readers.
- With `multiSelect`, Enter, Space and the checkboxes add a row to the selection or remove it. Before, they replaced the whole selection. Cmd+click on a Mac does the same as Ctrl+click. A plain click still replaces the selection.
- Checkboxes are named after their row's label.
- Arrow keys carry on from the row whose arrow or checkbox you clicked, and they keep working when you pass your own `onKeyDown`.
