---
"@devalok/shilp-sutra": patch
---

`DataTable` toolbar: it fits a phone screen. The toolbar never wrapped, so with search it was about 610 px wide and pushed a 390 px page sideways, with Export off the screen.

- With `globalFilter`, the Columns, density and Export buttons move below the search field when both do not fit on one line. The field then gets the full width.
- In a container narrower than the three buttons, the buttons wrap too.
- Where everything fits on one line, nothing changes: the DataTable stories at 768 and 1280 px are pixel-identical.

The switch follows the width of the table's container, not the screen, so a table in a narrow desktop panel is fixed as well.
