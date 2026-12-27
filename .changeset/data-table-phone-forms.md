---
"@devalok/shilp-sutra": minor
---

`DataTable` has four new forms for a phone. `mobileView="list"` gives one row each, `"slide"` keeps the title in place while the table slides, `"choose"` shows the title with one or two columns at a time, and `"open"` opens a row in place. Sorting, filters, picking, bulk actions, editing, totals, paging and export work in each. `meta.mobile` on a column says where it goes. New `totals` adds a last row with each column's `footer`. A table that sets none of these looks as before.

The CSV of an `expandable` table no longer has an empty `_expand` column.
