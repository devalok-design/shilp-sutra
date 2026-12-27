---
"@devalok/shilp-sutra": patch
---

`Table` and `DataTable`: a selected row has a thin accent edge at its start instead of a filled background, so amounts and badges in it stay easy to read. The ticked box still shows the selection. Stripes and hover look the same on selected and other rows, and a pinned column follows. To keep a fill, set it with `rowClassName` or on the row: `data-[state=selected]:bg-accent-4`.
