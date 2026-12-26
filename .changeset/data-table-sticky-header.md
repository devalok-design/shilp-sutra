---
'@devalok/shilp-sutra': minor
---

DataTable: `stickyHeader` now sticks. Before, the header scrolled away inside every scroll box (measured in the StickyHeader story: after scrolling the rows 200px the header sat 200px above the box's top edge; now 0px), because Table's own `overflow-auto` wrapper was the header's scrollport and never scrolled vertically. That wrapper is now the single scroll box: pass `maxHeight` with `stickyHeader` to get it. `stickyHeader` without `maxHeight` keeps today's layout (no new height cap). With `virtualRows`, the wrapper replaces the old outer scroll div at the same height (600px default), and the horizontal scrollbar now sits at the visible bottom of the box instead of below the last row.

Table: new optional `containerProps` and `containerRef` for the scroll wrapper `<div>` (className and style merge in), so a plain Table can be its own vertical scroller with a sticky header.
